import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPublicAppUrl } from "@/lib/bloom/public-app-url";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getPaidOrderForCurrentSession, getSessionContactProfile } from "@/lib/bloom/orders";
import { getOrCreateLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { normalizeEmail } from "@/lib/bloom/validation";
import { createChariowCheckout, getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  orderType: z.enum(["primary", "upsell"]),
  parentOrderId: z.string().uuid().optional(),
  lastName: z.string().trim().min(2).max(80),
  phoneNumber: z.string().trim().min(6).max(25).regex(/^[0-9+\s.-]+$/),
  phoneCountryCode: z.string().trim().length(2).regex(/^[A-Za-z]{2}$/),
});

export async function POST(request: NextRequest) {
  if (!isRealPaymentsEnabled()) {
    return NextResponse.json({ error: "Les paiements réels sont désactivés. Utilise le parcours en mode test." }, { status: 503 });
  }
  const baseUrl = getPublicAppUrl();
  if (!baseUrl) {
    return NextResponse.json({ error: "L’adresse publique HTTPS du tunnel doit être configurée avant d’ouvrir le paiement Chariow." }, { status: 503 });
  }
  const rate = checkRateLimit({ key: `catalog_checkout:${getClientIp(request)}`, limit: 8, windowMs: 60_000 });
  if (!rate.allowed) return NextResponse.json({ error: "Trop de tentatives rapprochées. Réessaie dans un instant." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });

  let rawBody: unknown;
  try { rawBody = await request.json(); } catch {
    return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 });
  }
  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) return NextResponse.json({ error: "Vérifie le nom et le téléphone renseignés." }, { status: 400 });

  const secret = process.env.BLOOM_SESSION_SECRET;
  const token = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const session = secret ? verifySessionToken(token, secret) : null;
  const [profile, personalization] = await Promise.all([
    getSessionContactProfile(),
    getPersonalizationForCurrentSession(),
  ]);
  if (!session || !profile || !personalization || profile.contactId !== session.contactId || personalization.contactId !== session.contactId) {
    return NextResponse.json({ error: "Reviens au parcours pour retrouver les informations de ta session." }, { status: 401 });
  }

  let productId: string;
  let metadata: Record<string, string>;
  let offerId: string | null = null;
  let parentOrderId: string | null = null;
  if (parsed.data.orderType === "primary") {
    productId = personalization.decision.primary_product_id;
    metadata = { order_type: "primary", product_code: "catalog", personalization_response_id: personalization.responseId };
  } else {
    if (!parsed.data.parentOrderId) return NextResponse.json({ error: "La commande précédente est requise avant cette étape." }, { status: 400 });
    const parentOrder = await getPaidOrderForCurrentSession(parsed.data.parentOrderId);
    if (!parentOrder || parentOrder.productCode !== "catalog" || (parentOrder.orderType !== "primary" && parentOrder.orderType !== "upsell")) {
      return NextResponse.json({ error: "Une commande précédente payée et vérifiée est requise." }, { status: 409 });
    }
    const offer = await getOrCreateLiveUpsellOffer(parentOrder, personalization);
    if (!offer || offer.decisionStatus === "declined" || offer.decisionStatus === "unavailable" || offer.decisionStatus === "accepted") {
      return NextResponse.json({ error: "Cette offre complémentaire n’est plus disponible." }, { status: 409 });
    }
    if (offer.decisionStatus === "checkout_started" && offer.checkoutUrl) {
      return NextResponse.json({ checkoutUrl: offer.checkoutUrl, resumed: true });
    }
    productId = offer.productId;
    offerId = offer.id;
    parentOrderId = parentOrder.id;
    const rootOrder = await getPaidOrderForCurrentSession(offer.rootOrderId);
    if (!rootOrder || rootOrder.orderType !== "primary") {
      return NextResponse.json({ error: "La commande initiale de cette séquence n’a pas pu être vérifiée." }, { status: 409 });
    }
    metadata = {
      order_type: "upsell",
      parent_external_order_id: parentOrder.externalOrderId,
      root_external_order_id: rootOrder.externalOrderId,
      upsell_position: String(offer.sequencePosition),
      upsell_offer_id: offer.id,
      personalization_response_id: personalization.responseId,
    };
  }

  if (!getCatalogProduct(productId)) return NextResponse.json({ error: "Ce produit ne correspond pas au catalogue Bloom autorisé." }, { status: 409 });
  const product = await getChariowProduct(productId);
  if (!product || product.id !== productId || product.status !== "published") {
    return NextResponse.json({ error: "Le produit n’est pas publié ou n’a pas pu être vérifié auprès de Chariow." }, { status: 409 });
  }
  if (!hasVerifiedOneTimePrice(product)) {
    return NextResponse.json({ error: "Le prix courant de ce produit n’est pas vérifiable auprès de Chariow." }, { status: 409 });
  }

  if (offerId) {
    const { data: reserved, error: reserveError } = await getSupabaseAdminClient()
      .from("upsell_offers")
      .update({ decision_status: "checkout_started", updated_at: new Date().toISOString() })
      .eq("id", offerId)
      .eq("decision_status", "offered")
      .select("id")
      .maybeSingle();
    if (reserveError || !reserved) {
      return NextResponse.json({ error: "Un checkout pour cette offre est déjà en cours. Reviens à ton récapitulatif pour le retrouver." }, { status: 409 });
    }
  }

  const redirectUrl = `${baseUrl}/confirmation?sale={sale_id}&order_type=${parsed.data.orderType}`;
  const result = await createChariowCheckout({
    productId,
    email: normalizeEmail(profile.email),
    firstName: profile.firstName,
    lastName: parsed.data.lastName,
    phoneNumber: parsed.data.phoneNumber.replace(/[\s.-]+/g, ""),
    phoneCountryCode: parsed.data.phoneCountryCode,
    redirectUrl,
    customMetadata: metadata,
  });
  if (!result.ok) {
    if (offerId) await getSupabaseAdminClient().from("upsell_offers").update({ decision_status: "offered", updated_at: new Date().toISOString() }).eq("id", offerId).eq("decision_status", "checkout_started").is("external_upsell_sale_id", null);
    return NextResponse.json({ error: result.message }, { status: result.status });
  }

  if (result.data.step === "already_purchased") {
    if (offerId) await getSupabaseAdminClient().from("upsell_offers").update({ decision_status: "unavailable", updated_at: new Date().toISOString() }).eq("id", offerId).eq("decision_status", "checkout_started");
    const parentOrder = parentOrderId ? await getPaidOrderForCurrentSession(parentOrderId) : null;
    const nextOffer = parentOrder ? await getOrCreateLiveUpsellOffer(parentOrder, personalization) : null;
    return NextResponse.json({
      offerSkipped: true,
      nextOfferAvailable: Boolean(nextOffer && nextOffer.decisionStatus === "offered"),
      message: "Chariow indique que cette ressource est déjà associée à ton compte. La séquence a été vérifiée à nouveau.",
    });
  }
  if (!result.data.saleId) {
    if (offerId) await getSupabaseAdminClient().from("upsell_offers").update({ decision_status: "offered", updated_at: new Date().toISOString() }).eq("id", offerId).eq("decision_status", "checkout_started").is("external_upsell_sale_id", null);
    return NextResponse.json({ error: "Chariow n’a pas retourné de référence de vente; aucun checkout n’a été ouvert." }, { status: 502 });
  }

  if (offerId) {
    const { error } = await getSupabaseAdminClient().from("upsell_offers").update({
      decision_status: "checkout_started",
      external_upsell_sale_id: result.data.saleId,
      checkout_url: result.data.checkoutUrl,
      updated_at: new Date().toISOString(),
    }).eq("id", offerId).eq("decision_status", "checkout_started");
    if (error) console.error("[bloom][catalog-checkout] Could not persist upsell checkout", { code: error.code });
  }

  try {
    await getSupabaseAdminClient().from("events").insert({
      contact_id: profile.contactId,
      session_id: profile.sessionId,
      event_type: parsed.data.orderType === "upsell" ? "upsell_checkout_initiated" : "primary_checkout_initiated",
      source: "web",
      external_event_id: `catalog_checkout:${result.data.saleId}`,
      metadata: { product_id: productId, order_type: parsed.data.orderType, parent_order_id: parentOrderId },
    });
  } catch {
    // Commerce state is authoritative in Chariow and orders; analytics remains best-effort.
  }

  return NextResponse.json({ checkoutUrl: result.data.checkoutUrl ?? `${baseUrl}/confirmation?sale=${encodeURIComponent(result.data.saleId)}&order_type=${parsed.data.orderType}` });
}
