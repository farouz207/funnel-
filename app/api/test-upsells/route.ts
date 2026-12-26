import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { areTestOrdersEnabled } from "@/lib/bloom/commerce-mode";
import { getPersonalizationForSession } from "@/lib/bloom/personalization-storage";
import { getTestOrderChainForSession, getTestOrderForSession } from "@/lib/bloom/test-orders";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { getOrCreateTestUpsellOffer } from "@/lib/bloom/test-upsells";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getChariowProduct } from "@/lib/chariow/client";

const requestSchema = z.object({
  parentTestOrderId: z.string().uuid(),
  action: z.enum(["accepted", "declined"]),
});

export async function POST(request: NextRequest) {
  if (!areTestOrdersEnabled()) {
    return NextResponse.json({ error: "Les décisions d’upsell sont désactivées dans cet environnement." }, { status: 403 });
  }

  const rate = checkRateLimit({ key: `test_upsell:${getClientIp(request)}`, limit: 8, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: "Trop de tentatives rapprochées. Réessaie dans un instant." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  }

  let rawBody: unknown;
  try { rawBody = await request.json(); } catch {
    return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 });
  }
  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) return NextResponse.json({ error: "Décision d’upsell invalide." }, { status: 400 });

  const secret = process.env.BLOOM_SESSION_SECRET;
  const token = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const session = secret ? verifySessionToken(token, secret) : null;
  if (!session) return NextResponse.json({ error: "Session de test invalide." }, { status: 401 });

  const [parentOrder, personalization] = await Promise.all([
    getTestOrderForSession(parsed.data.parentTestOrderId, session.sessionId),
    getPersonalizationForSession(session.contactId, session.sessionId),
  ]);
  const chain = parentOrder ? await getTestOrderChainForSession(parentOrder.id, session.sessionId) : null;
  const rootOrder = chain?.[0];
  if (
    !parentOrder
    || !chain
    || chain.at(-1)?.id !== parentOrder.id
    || !rootOrder
    || rootOrder.orderType !== "primary"
    || parentOrder.productCode !== "catalog"
    || parentOrder.verificationStatus !== "verified"
    || !personalization
    || personalization.sessionId !== session.sessionId
    || personalization.contactId !== session.contactId
    || personalization.decision.primary_product_id !== rootOrder.productId
  ) {
    return NextResponse.json({ error: "Une commande de test vérifiée dans cette séquence est nécessaire." }, { status: 409 });
  }

  const offer = await getOrCreateTestUpsellOffer(parentOrder, personalization);
  if (!offer) {
    return NextResponse.json({ error: "Aucune prochaine étape publiée n’a pu être vérifiée." }, { status: 409 });
  }

  if (parsed.data.action === "accepted") {
    const currentProduct = await getChariowProduct(offer.productId);
    if (currentProduct?.id !== offer.productId || currentProduct.status !== "published" || currentProduct.name !== offer.productName) {
      return NextResponse.json({ error: "Cette ressource n’est plus disponible sur Chariow." }, { status: 409 });
    }
  }

  try {
    const { data, error } = await getSupabaseAdminClient().rpc("respond_to_test_upsell_sequential", {
      p_parent_test_order_id: parentOrder.id,
      p_session_id: session.sessionId,
      p_action: parsed.data.action,
    });
    if (error) {
      console.error("[bloom][test-upsell] Decision RPC failed", { code: error.code });
      return NextResponse.json({ error: error.code === "PGRST202" ? "La migration 008_sequential_upsells_and_purchase_confirmations.sql doit être appliquée à Supabase pour terminer ce test." : "Impossible d’enregistrer la décision d’upsell." }, { status: 503 });
    }
    const row = Array.isArray(data) ? data[0] as { decision_status?: string; test_order_id?: string | null } | undefined : undefined;
    if (row?.decision_status !== "accepted" && row?.decision_status !== "declined") {
      return NextResponse.json({ error: "La décision n’a pas été confirmée." }, { status: 503 });
    }
    return NextResponse.json({ decisionStatus: row.decision_status, testOrderId: row.test_order_id ?? null });
  } catch {
    return NextResponse.json({ error: "Service de test temporairement indisponible." }, { status: 503 });
  }
}
