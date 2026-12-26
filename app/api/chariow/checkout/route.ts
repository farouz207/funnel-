import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPublicAppUrl } from "@/lib/bloom/public-app-url";
import { getChariowProductId } from "@/lib/bloom/offers";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { normalizeEmail } from "@/lib/bloom/validation";
import { createChariowCheckout } from "@/lib/chariow/client";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

const checkoutRequestSchema = z.object({
  productCode: z.enum(["guide", "charisme"]),
  firstName: z.string().trim().min(2).max(80).optional(),
  lastName: z
    .string()
    .trim()
    .min(2, "Indique ton nom (au moins 2 caractères).")
    .max(80),
  phoneNumber: z
    .string()
    .trim()
    .min(6, "Indique un numéro de téléphone valide.")
    .max(25)
    .regex(/^[0-9+\s.-]+$/, "Utilise uniquement des chiffres pour ton numéro."),
  phoneCountryCode: z
    .string()
    .trim()
    .length(2, "Choisis ton pays.")
    .regex(/^[A-Za-z]{2}$/),
  email: z
    .string()
    .trim()
    .email("Indique une adresse email valide.")
    .max(254)
    .transform(normalizeEmail)
    .optional(),
});

export async function POST(request: NextRequest) {
  if (!isRealPaymentsEnabled()) {
    return NextResponse.json(
      { error: "Les paiements réels sont temporairement désactivés. Utilise une commande de test." },
      { status: 503 },
    );
  }

  const baseUrl = getPublicAppUrl();
  if (!baseUrl) {
    return NextResponse.json(
      { error: "L’adresse publique HTTPS du tunnel doit être configurée avant d’ouvrir le paiement Chariow." },
      { status: 503 },
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `chariow_checkout:${ip}`,
    limit: 10,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Patiente quelques secondes." },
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
    return NextResponse.json(
      { error: "Format de requête invalide." },
      { status: 400 },
    );
  }

  const parsed = checkoutRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: firstErr || "Vérifie tes informations (nom, prénom, email et téléphone)." },
      { status: 400 },
    );
  }

  const { productCode, lastName, phoneNumber, phoneCountryCode } = parsed.data;
  let { firstName, email } = parsed.data;
  let contactId: string | null = null;
  let sessionId: string | null = null;

  // Read verified session contact if available
  const sessionSecret = process.env.BLOOM_SESSION_SECRET;
  const cookieToken = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const verified = sessionSecret
    ? verifySessionToken(cookieToken, sessionSecret)
    : null;

  if (verified) {
    contactId = verified.contactId;
    sessionId = verified.sessionId;
    if (!firstName || !email) {
      try {
        const supabase = getSupabaseAdminClient();
        const { data } = await supabase
          .from("contacts")
          .select("first_name, email_normalized")
          .eq("id", verified.contactId)
          .maybeSingle();

        if (data) {
          firstName = firstName || data.first_name;
          email = email || data.email_normalized;
        }
      } catch {
        // Fallback to explicit fields below
      }
    }
  }

  if (!firstName || !email) {
    return NextResponse.json(
      {
        error:
          "Indique ton prénom et ton adresse email pour accéder au paiement.",
      },
      { status: 400 },
    );
  }

  const productId = getChariowProductId(productCode);
  if (!productId) {
    return NextResponse.json(
      {
        error:
          "Le produit Chariow n’est pas encore configuré côté serveur.",
      },
      { status: 503 },
    );
  }

  const redirectUrl = `${baseUrl}/confirmation?sale={sale_id}&order_type=primary`;

  const result = await createChariowCheckout({
    productId,
    email,
    firstName,
    lastName,
    phoneNumber: phoneNumber.replace(/[\s.-]+/g, ""),
    phoneCountryCode,
    redirectUrl,
    customMetadata: { order_type: "primary", product_code: productCode },
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  if (result.data.step === "already_purchased") {
    return NextResponse.json(
      { error: "Cette ressource est déjà associée à ton compte Chariow." },
      { status: 409 },
    );
  }

  if (!result.data.checkoutUrl && !(result.data.step === "completed" && result.data.saleId)) {
    return NextResponse.json({ error: "Chariow n’a pas retourné de page de paiement exploitable." }, { status: 502 });
  }

  // Record checkout initiation (non-blocking)
  try {
    const supabase = getSupabaseAdminClient();
    await supabase.from("events").insert({
      contact_id: contactId,
      session_id: sessionId,
      event_type: "checkout_initiated",
      source: "web",
      metadata: {
        product_code: productCode,
        sale_id: result.data.saleId,
      },
    });
  } catch {
    // Non-blocking telemetry
  }

  return NextResponse.json(
    {
      checkoutUrl: result.data.checkoutUrl ?? `${baseUrl}/confirmation?sale=${encodeURIComponent(result.data.saleId ?? "")}`,
      saleId: result.data.saleId,
    },
    { status: 200 },
  );
}
