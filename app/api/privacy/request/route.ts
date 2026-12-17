import { NextResponse, type NextRequest } from "next/server";
import { privacyRequestSchema } from "@/lib/bloom/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `privacy_request:${ip}`,
    limit: 5,
    windowMs: 300_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Trop de demandes envoyées. Merci de patienter quelques minutes.",
      },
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

  const parsed = privacyRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Vérifie les informations saisies.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const input = parsed.data;
  if (input.website && input.website.trim().length > 0) {
    return NextResponse.json({ error: "Demande refusée." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("privacy_requests").insert({
      email_normalized: input.email,
      request_type: input.requestType,
      details: input.details ?? null,
    });

    if (error) {
      console.error("[bloom][privacy-request] Supabase error", {
        code: error.code,
      });
      return NextResponse.json(
        { error: "Impossible d’enregistrer ta demande pour le moment." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Service temporairement indisponible." },
      { status: 503 },
    );
  }
}
