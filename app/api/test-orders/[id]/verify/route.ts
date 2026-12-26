import { NextResponse, type NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { areTestOrdersEnabled } from "@/lib/bloom/commerce-mode";
import {
  serializeTestOrder,
  TEST_ORDER_SELECT,
  type TestOrderRow,
} from "@/lib/bloom/test-orders";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getChariowProduct } from "@/lib/chariow/client";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!areTestOrdersEnabled()) {
    return NextResponse.json(
      { error: "Les commandes de test sont désactivées dans cet environnement." },
      { status: 403 },
    );
  }

  const rate = checkRateLimit({
    key: `test_order_verify:${getClientIp(request)}`,
    limit: 12,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de vérifications rapprochées. Réessaie dans un instant." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Identifiant de test invalide." }, { status: 400 });
  }

  const sessionSecret = process.env.BLOOM_SESSION_SECRET;
  const cookieToken = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const session = sessionSecret
    ? verifySessionToken(cookieToken, sessionSecret)
    : null;
  if (!session) {
    return NextResponse.json({ error: "Session de test invalide." }, { status: 401 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data: existing, error: readError } = await supabase
      .from("test_orders")
      .select(TEST_ORDER_SELECT)
      .eq("id", id)
      .eq("session_id", session.sessionId)
      .maybeSingle();

    if (["PGRST205", "PGRST204", "42703"].includes(readError?.code ?? "")) {
      return NextResponse.json(
        { error: "Les migrations 005, 006 et 007 doivent être appliquées à Supabase avant d’utiliser les commandes de test." },
        { status: 503 },
      );
    }

    if (readError || !existing) {
      return NextResponse.json({ error: "Commande de test introuvable pour cette session." }, { status: 404 });
    }

    const row = existing as TestOrderRow;
    const product = await getChariowProduct(row.chariow_product_id);
    if (!product || product.id !== row.chariow_product_id || !product.status) {
      return NextResponse.json(
        { error: "Le produit n’a pas pu être vérifié auprès de Chariow." },
        { status: 503 },
      );
    }

    const verificationStatus =
      product.status === "published" ? "verified" : "unavailable";
    const { data: updated, error: updateError } = await supabase
      .from("test_orders")
      .update({
        product_name: product.name,
        product_status: product.status,
        product_type: product.type,
        verification_status: verificationStatus,
        verified_at: verificationStatus === "verified" ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("session_id", session.sessionId)
      .select(TEST_ORDER_SELECT)
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        { error: "Impossible d’enregistrer la vérification de test." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        testOrder: serializeTestOrder(updated as TestOrderRow),
        error:
          verificationStatus === "verified"
            ? undefined
            : "Le produit est enregistré, mais son statut Chariow ne permet pas de continuer le test.",
      },
      { status: verificationStatus === "verified" ? 200 : 409 },
    );
  } catch {
    return NextResponse.json(
      { error: "Service de test temporairement indisponible." },
      { status: 503 },
    );
  }
}
