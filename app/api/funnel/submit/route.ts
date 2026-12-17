import { NextResponse, type NextRequest } from "next/server";
import {
  BLOOM_SESSION_COOKIE,
  BLOOM_SESSION_MAX_AGE_SECONDS,
} from "@/lib/bloom/cookies";
import { buildEmpatheticMessage } from "@/lib/bloom/personalization";
import { createSessionToken } from "@/lib/bloom/session-token";
import { funnelSubmitSchema } from "@/lib/bloom/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

interface RpcSubmitRow {
  contact_id: string;
  response_id: string;
  first_name: string;
  already_processed: boolean;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `funnel_submit:${ip}`,
    limit: 12,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Trop de tentatives rapprochées. Patiente quelques instants avant de réessayer.",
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

  const parsed = funnelSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstFieldError = Object.values(fieldErrors).flat()[0];
    console.warn("[bloom][funnel-submit] Validation failed", {
      fields: Object.keys(fieldErrors),
    });
    return NextResponse.json(
      {
        error:
          firstFieldError || "Certains champs sont invalides ou incomplets.",
        details: fieldErrors,
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  // Honeypot anti-bot check
  if (input.website && input.website.trim().length > 0) {
    console.warn("[bloom][funnel-submit] Honeypot triggered");
    return NextResponse.json(
      { error: "Soumission refusée." },
      { status: 400 },
    );
  }

  const policyVersion = process.env.NEXT_PUBLIC_POLICY_VERSION || "v1.0";

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("submit_bloom_funnel", {
      p_idempotency_key: input.idempotencyKey,
      p_first_name: input.firstName,
      p_email_normalized: input.email,
      p_marketing_consent: input.marketingConsent,
      p_policy_version: policyVersion,
      p_difficulties: input.difficulties,
      p_other_difficulty: input.otherDifficulty ?? null,
      p_situations: input.situations,
      p_primary_goal: input.primaryGoal,
      p_personal_note: input.personalNote ?? null,
      p_attribution: input.attribution,
      p_session_id: input.sessionId,
    });

    if (error) {
      console.error("[bloom][funnel-submit] Supabase RPC error", {
        code: error.code,
      });
      return NextResponse.json(
        {
          error:
            "Impossible d’enregistrer tes réponses pour le moment. Merci de réessayer.",
        },
        { status: 500 },
      );
    }

    const row = Array.isArray(data)
      ? (data[0] as RpcSubmitRow | undefined)
      : (data as RpcSubmitRow | null);

    if (!row?.contact_id) {
      console.error("[bloom][funnel-submit] Empty RPC result");
      return NextResponse.json(
        {
          error:
            "Impossible de finaliser l’enregistrement. Merci de réessayer.",
        },
        { status: 500 },
      );
    }

    const message = buildEmpatheticMessage({
      firstName: row.first_name || input.firstName,
      difficulties: input.difficulties,
      situations: input.situations,
      primaryGoal: input.primaryGoal,
    });

    const response = NextResponse.json(
      {
        message,
        alreadyProcessed: Boolean(row.already_processed),
      },
      { status: 200 },
    );

    const sessionSecret = process.env.BLOOM_SESSION_SECRET;
    if (sessionSecret && sessionSecret.length >= 16) {
      const token = createSessionToken(
        { contactId: row.contact_id, sessionId: input.sessionId },
        sessionSecret,
      );
      response.cookies.set(BLOOM_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: BLOOM_SESSION_MAX_AGE_SECONDS,
      });
    }

    return response;
  } catch (err) {
    console.error("[bloom][funnel-submit] Unexpected failure", {
      type: err instanceof Error ? err.name : "unknown",
    });
    return NextResponse.json(
      {
        error:
          "Service temporairement indisponible. Tes réponses sont conservées sur cet écran, réessaie dans un instant.",
      },
      { status: 503 },
    );
  }
}
