import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { areTestOrdersEnabled, isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPaidOrderChainForCurrentSession, getSessionContactProfile } from "@/lib/bloom/orders";
import { getLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import { getTestOrderChainForCurrentSession } from "@/lib/bloom/test-orders";
import { getTestUpsellOffer } from "@/lib/bloom/test-upsells";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const schema = z.object({
  action: z.enum(["page_view", "accept_click", "decline_click"]),
  eventId: z.string().uuid(),
  parentOrderId: z.string().uuid(),
  isTest: z.boolean(),
  productId: z.string().regex(/^prd_[a-z0-9]+$/),
  sequencePosition: z.number().int().min(1).max(4),
  copyVersion: z.string().min(1).max(20),
});

export async function POST(request: NextRequest) {
  const rate = checkRateLimit({ key: `upsell_track:${getClientIp(request)}`, limit: 60, windowMs: 60_000 });
  if (!rate.allowed) return new NextResponse(null, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });

  let rawBody: unknown;
  try { rawBody = await request.json(); } catch { return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 }); }
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) return NextResponse.json({ error: "Événement d’upsell invalide." }, { status: 400 });

  const { action, eventId, parentOrderId, isTest, productId, sequencePosition, copyVersion } = parsed.data;
  const profile = await getSessionContactProfile();
  if (!profile) return new NextResponse(null, { status: 401 });

  let rootProductId: string | null = null;
  let offerMatches = false;
  if (isTest) {
    if (!areTestOrdersEnabled()) return new NextResponse(null, { status: 403 });
    const chain = await getTestOrderChainForCurrentSession(parentOrderId);
    const offer = await getTestUpsellOffer(parentOrderId, profile.sessionId);
    rootProductId = chain?.[0]?.productId ?? null;
    offerMatches = Boolean(chain && offer
      && offer.productId === productId
      && offer.sequencePosition === sequencePosition
      && offer.copyVersion === copyVersion);
  } else {
    if (!isRealPaymentsEnabled()) return new NextResponse(null, { status: 403 });
    const chain = await getPaidOrderChainForCurrentSession(parentOrderId);
    const offer = await getLiveUpsellOffer(parentOrderId);
    rootProductId = chain?.[0]?.productId ?? null;
    offerMatches = Boolean(chain && offer
      && offer.productId === productId
      && offer.sequencePosition === sequencePosition
      && offer.copyVersion === copyVersion);
  }
  if (!rootProductId || !offerMatches) return new NextResponse(null, { status: 404 });

  const eventType = `${isTest ? "test_" : ""}upsell_${action}`;
  const { error } = await getSupabaseAdminClient().from("events").upsert({
    contact_id: profile.contactId,
    session_id: profile.sessionId,
    event_type: eventType,
    source: "web",
    external_event_id: `upsell_analytics:${eventId}`,
    metadata: {
      mode: isTest ? "test" : "live",
      parent_order_id: parentOrderId,
      root_product_id: rootProductId,
      product_id: productId,
      sequence_position: sequencePosition,
      copy_version: copyVersion,
    },
  }, { onConflict: "external_event_id", ignoreDuplicates: true });
  if (error) return new NextResponse(null, { status: 503 });
  return new NextResponse(null, { status: 204 });
}
