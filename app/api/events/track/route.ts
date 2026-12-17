import { NextResponse, type NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { eventTrackSchema } from "@/lib/bloom/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `events_track:${ip}`,
    limit: 30,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return new NextResponse(null, {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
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

  const parsed = eventTrackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Événement non valide." },
      { status: 400 },
    );
  }

  const { eventType, sessionId } = parsed.data;
  const sessionSecret = process.env.BLOOM_SESSION_SECRET;
  const cookieToken = request.cookies.get(BLOOM_SESSION_COOKIE)?.value;
  const verified = sessionSecret
    ? verifySessionToken(cookieToken, sessionSecret)
    : null;

  const contactId = verified ? verified.contactId : null;
  const effectiveSessionId = verified ? verified.sessionId : sessionId;
  const externalEventId = `${eventType}:${effectiveSessionId}`;

  try {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("events").upsert(
      {
        contact_id: contactId,
        session_id: effectiveSessionId,
        event_type: eventType,
        source: "web",
        external_event_id: externalEventId,
        metadata: {},
      },
      {
        onConflict: "external_event_id",
        ignoreDuplicates: true,
      },
    );

    if (error) {
      console.error("[bloom][events-track] Supabase error", {
        code: error.code,
      });
      return new NextResponse(null, { status: 500 });
    }

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
