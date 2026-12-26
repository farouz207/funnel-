import { NextResponse, type NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { areTestOrdersEnabled } from "@/lib/bloom/commerce-mode";
import { serializeTestOrder, TEST_ORDER_SELECT, type TestOrderRow } from "@/lib/bloom/test-orders";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { testOrderCreateSchema } from "@/lib/bloom/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getChariowProduct } from "@/lib/chariow/client";
import { getChariowProductId } from "@/lib/bloom/offers";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getPersonalizationForSession } from "@/lib/bloom/personalization-storage";

export async function POST(request: NextRequest) {
  if (!areTestOrdersEnabled()) {
    return NextResponse.json(
      { error: "Les commandes de test sont désactivées dans cet environnement." },
      { status: 403 },
    );
  }

  const rate = checkRateLimit({
    key: `test_order_create:${getClientIp(request)}`,
    limit: 8,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de commandes de test rapprochées. Réessaie dans un instant." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 });
  }

  const parsed = testOrderCreateSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: firstError || "Vérifie les informations de la commande de test." },
      { status: 400 },
    );
  }

  const sessionSecret = process.env.BLOOM_SESSION_SECRET;
  const cookieToken = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const session = sessionSecret
    ? verifySessionToken(cookieToken, sessionSecret)
    : null;
  if (!session) {
    return NextResponse.json(
      { error: "Reviens au parcours pour créer une commande de test associée à ta session." },
      { status: 401 },
    );
  }

  const catalogProduct = parsed.data.productId
    ? getCatalogProduct(parsed.data.productId)
    : null;
  if (parsed.data.productId && !catalogProduct) {
    return NextResponse.json(
      { error: "Cet identifiant ne correspond pas à un produit autorisé du catalogue." },
      { status: 400 },
    );
  }
  if (parsed.data.productId) {
    const personalization = await getPersonalizationForSession(session.contactId, session.sessionId);
    if (
      !personalization
      || personalization.sessionId !== session.sessionId
      || personalization.contactId !== session.contactId
      || personalization.decision.primary_product_id !== parsed.data.productId
    ) {
      return NextResponse.json(
        { error: "La commande principale doit correspondre au produit de ton analyse personnalisée." },
        { status: 409 },
      );
    }
  }
  const productCode = parsed.data.productId ? "catalog" : parsed.data.productCode;
  const productId = parsed.data.productId || (parsed.data.productCode ? getChariowProductId(parsed.data.productCode) : null);
  if (!productId || !productCode) {
    return NextResponse.json(
      { error: "L’identifiant du produit Chariow n’est pas configuré." },
      { status: 503 },
    );
  }

  const product = await getChariowProduct(productId);
  if (!product || product.id !== productId || !product.status) {
    return NextResponse.json(
      { error: "Impossible de vérifier le produit Chariow en lecture seule." },
      { status: 503 },
    );
  }
  if (product.status !== "published") {
    return NextResponse.json(
      { error: "Le produit associé n’est pas publié sur Chariow." },
      { status: 409 },
    );
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data: contact, error: contactError } = await supabase
      .from("contacts")
      .select("id, first_name, email_normalized")
      .eq("id", session.contactId)
      .maybeSingle();

    if (contactError || !contact) {
      return NextResponse.json(
        { error: "Le profil associé à cette session est introuvable." },
        { status: 401 },
      );
    }

    const { data, error } = await supabase
      .from("test_orders")
      .insert({
        session_id: session.sessionId,
        contact_id: session.contactId,
        product_code: productCode,
        chariow_product_id: product.id,
        product_name: product.name,
        product_status: product.status,
        product_type: product.type,
        quoted_amount: product.priceValue,
        currency: product.currency || "XOF",
        customer_first_name: contact.first_name,
        customer_last_name: parsed.data.lastName ?? null,
        customer_email: contact.email_normalized,
        mode: "simulation",
        payment_status: "not_paid",
        verification_status: "created",
        order_type: "primary",
      })
      .select(TEST_ORDER_SELECT)
      .single();

    if (error || !data) {
      console.error("[bloom][test-order-create] Supabase insert failed", {
        code: error?.code ?? "empty_result",
      });
      return NextResponse.json(
        {
          error:
            ["PGRST205", "PGRST204", "42703"].includes(error?.code ?? "")
              ? "Les migrations 005, 006 et 007 doivent être appliquées à Supabase avant d’utiliser les commandes et offres de test."
              : "Impossible d’enregistrer la commande de test.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { testOrder: serializeTestOrder(data as TestOrderRow) },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Service de test temporairement indisponible." },
      { status: 503 },
    );
  }
}
