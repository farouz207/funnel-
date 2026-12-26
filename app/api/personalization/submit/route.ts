import { NextResponse, type NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE, BLOOM_SESSION_MAX_AGE_SECONDS } from "@/lib/bloom/cookies";
import { calculatePersonalizedDecision } from "@/lib/bloom/decision-engine";
import { createSessionToken } from "@/lib/bloom/session-token";
import { smartFunnelSubmitSchema } from "@/lib/bloom/smart-funnel-validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

interface SmartFunnelRpcRow {
  contact_id: string;
  response_id: string;
  first_name: string;
  already_processed: boolean;
  decision_result: unknown;
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit({ key: `smart_funnel_submit:${getClientIp(request)}`, limit: 12, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives rapprochées. Réessaie dans un instant." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 });
  }

  const parsed = smartFunnelSubmitSchema.safeParse(body);
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    const firstError = Object.values(fields).flat()[0];
    return NextResponse.json({ error: firstError || "Vérifie les réponses du parcours." }, { status: 400 });
  }
  const input = parsed.data;
  if (input.website?.trim()) {
    return NextResponse.json({ error: "Soumission refusée." }, { status: 400 });
  }

  let decision;
  try {
    decision = calculatePersonalizedDecision(input.answers);
  } catch {
    return NextResponse.json({ error: "Les réponses ne permettent pas de calculer une recommandation." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("submit_smart_funnel", {
      p_idempotency_key: input.idempotencyKey,
      p_first_name: input.firstName,
      p_email_normalized: input.email,
      p_marketing_consent: input.marketingConsent,
      p_policy_version: process.env.NEXT_PUBLIC_POLICY_VERSION || "v1.0",
      p_answers: input.answers,
      p_decision_result: decision,
      p_attribution: input.attribution,
      p_session_id: input.sessionId,
    });

    if (error) {
      const migrationMissing = error.code === "PGRST202" || error.code === "42883";
      console.error("[bloom][personalization-submit] Supabase RPC error", {
        code: error.code,
        migrationMissing,
      });
      return NextResponse.json(
        { error: migrationMissing
          ? "Le service d’enregistrement n’est pas encore disponible. Tes réponses restent dans cet onglet; réessaie un peu plus tard."
          : "Impossible d’enregistrer tes réponses pour le moment. Réessaie dans un instant." },
        { status: 503 },
      );
    }

    const row = Array.isArray(data) ? data[0] as SmartFunnelRpcRow | undefined : data as SmartFunnelRpcRow | null;
    if (!row?.contact_id) {
      return NextResponse.json({ error: "Impossible de finaliser l’enregistrement. Réessaie dans un instant." }, { status: 503 });
    }

    const response = NextResponse.json({
      responseId: row.response_id,
      decision: row.decision_result || decision,
      alreadyProcessed: Boolean(row.already_processed),
    });
    const secret = process.env.BLOOM_SESSION_SECRET;
    if (secret && secret.length >= 16) {
      response.cookies.set(BLOOM_SESSION_COOKIE, createSessionToken({ contactId: row.contact_id, sessionId: input.sessionId }, secret), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: BLOOM_SESSION_MAX_AGE_SECONDS,
      });
    }
    return response;
  } catch (caught) {
    console.error("[bloom][personalization-submit] Supabase request failed", {
      type: caught instanceof Error ? caught.name : "unknown",
    });
    return NextResponse.json({ error: "Service temporairement indisponible. Tes réponses sont conservées dans cet onglet." }, { status: 503 });
  }
}

