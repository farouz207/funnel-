import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const schema = z.object({
  eventType: z.enum(["educational_module_viewed", "recommendation_clicked"]),
  moduleId: z.string().max(100).optional(),
  productId: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  const rate = checkRateLimit({ key: `personalization_event:${getClientIp(request)}`, limit: 40, windowMs: 60_000 });
  if (!rate.allowed) return NextResponse.json({ error: "Trop de requêtes." }, { status: 429 });
  const secret = process.env.BLOOM_SESSION_SECRET;
  const token = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const session = secret ? verifySessionToken(token, secret) : null;
  if (!session) return NextResponse.json({ error: "Session invalide." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Événement invalide." }, { status: 400 });
  const input = parsed.data;

  const personalization = await getPersonalizationForCurrentSession();
  if (!personalization || personalization.sessionId !== session.sessionId) {
    return NextResponse.json({ error: "Parcours introuvable pour cette session." }, { status: 404 });
  }
  if (input.eventType === "educational_module_viewed" && input.moduleId !== personalization.decision.educational_module_id) {
    return NextResponse.json({ error: "Module non associé à cette recommandation." }, { status: 409 });
  }
  if (input.eventType === "recommendation_clicked") {
    const primaryProduct = getCatalogProduct(personalization.decision.primary_product_id);
    const allowedProductIds = new Set([
      personalization.decision.primary_product_id,
      ...(primaryProduct?.complementaryProductIds ?? []),
    ]);
    if (!input.productId || !allowedProductIds.has(input.productId)) {
      return NextResponse.json({ error: "Produit non associé à ce parcours." }, { status: 409 });
    }
  }

  const targetId = input.eventType === "educational_module_viewed" ? input.moduleId : input.productId;
  try {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("events").upsert({
      contact_id: session.contactId,
      session_id: session.sessionId,
      event_type: input.eventType,
      source: "web",
      external_event_id: `personalization:${input.eventType}:${session.sessionId}:${targetId}`,
      metadata: {
        response_id: personalization.responseId,
        module_id: input.moduleId || null,
        product_id: input.productId || null,
      },
    }, { onConflict: "external_event_id", ignoreDuplicates: true });
    if (error) return NextResponse.json({ error: "Impossible d’enregistrer l’événement." }, { status: 503 });
    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ error: "Service de suivi indisponible." }, { status: 503 });
  }
}

