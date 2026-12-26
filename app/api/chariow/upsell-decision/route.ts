import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPaidOrderForCurrentSession } from "@/lib/bloom/orders";
import { getLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const schema = z.object({ parentOrderId: z.string().uuid(), action: z.literal("declined") });

export async function POST(request: NextRequest) {
  if (!isRealPaymentsEnabled()) return NextResponse.json({ error: "Les paiements réels sont désactivés." }, { status: 503 });
  const rate = checkRateLimit({ key: `live_upsell_decision:${getClientIp(request)}`, limit: 8, windowMs: 60_000 });
  if (!rate.allowed) return NextResponse.json({ error: "Trop de tentatives rapprochées." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  let rawBody: unknown;
  try { rawBody = await request.json(); } catch { return NextResponse.json({ error: "Format de requête invalide." }, { status: 400 }); }
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) return NextResponse.json({ error: "Décision d’upsell invalide." }, { status: 400 });

  const parentOrder = await getPaidOrderForCurrentSession(parsed.data.parentOrderId);
  if (!parentOrder || parentOrder.productCode !== "catalog" || (parentOrder.orderType !== "primary" && parentOrder.orderType !== "upsell")) {
    return NextResponse.json({ error: "Une commande précédente payée et vérifiée est requise." }, { status: 409 });
  }
  const offer = await getLiveUpsellOffer(parentOrder.id);
  if (!offer) return NextResponse.json({ error: "Cette offre n’existe pas pour cette commande." }, { status: 404 });
  if (offer.decisionStatus === "declined") return NextResponse.json({ decisionStatus: "declined" });
  if (offer.decisionStatus !== "offered") return NextResponse.json({ error: "Le checkout complémentaire a déjà commencé." }, { status: 409 });

  const { data, error } = await getSupabaseAdminClient()
    .from("upsell_offers")
    .update({ decision_status: "declined", updated_at: new Date().toISOString() })
    .eq("id", offer.id)
    .eq("decision_status", "offered")
    .select("id")
    .maybeSingle();
  if (error || !data) return NextResponse.json({ error: "La décision a déjà été enregistrée." }, { status: 409 });
  return NextResponse.json({ decisionStatus: "declined", parentOrderId: parentOrder.id });
}
