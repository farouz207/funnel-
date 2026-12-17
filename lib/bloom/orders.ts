import "server-only";
import { cookies } from "next/headers";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import {
  resolveOfferCodeByProductId,
  type OfferCode,
} from "@/lib/bloom/offers";
import {
  buildEmpatheticMessage,
  type EmpatheticMessage,
} from "@/lib/bloom/personalization";
import type {
  DifficultyId,
  GoalId,
  SituationId,
} from "@/lib/bloom/questionnaire";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { normalizeEmail } from "@/lib/bloom/validation";
import { getChariowSale } from "@/lib/chariow/client";
import { normalizeChariowSaleStatus } from "@/lib/chariow/webhook";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export interface VerifiedPaidOrder {
  id: string;
  productCode: OfferCode;
  externalOrderId: string;
  amountMinor: number;
  currency: string;
  occurredAt: string;
}

export interface SessionContactProfile {
  contactId: string;
  sessionId: string;
  firstName: string;
  email: string;
}

export async function getSessionContactProfile(): Promise<SessionContactProfile | null> {
  const secret = process.env.BLOOM_SESSION_SECRET;
  if (!secret || secret.length < 16) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(BLOOM_SESSION_COOKIE)?.value;
  const verified = verifySessionToken(token, secret);
  if (!verified) return null;

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("contacts")
      .select("id, first_name, email_normalized")
      .eq("id", verified.contactId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      contactId: data.id,
      sessionId: verified.sessionId,
      firstName: data.first_name,
      email: data.email_normalized,
    };
  } catch {
    return null;
  }
}

export async function getLatestEmpatheticMessageForSession(): Promise<EmpatheticMessage | null> {
  const profile = await getSessionContactProfile();
  if (!profile) return null;

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("questionnaire_responses")
      .select("difficulties, situations, primary_goal")
      .eq("contact_id", profile.contactId)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    return buildEmpatheticMessage({
      firstName: profile.firstName,
      difficulties: (data.difficulties || []) as DifficultyId[],
      situations: (data.situations || []) as SituationId[],
      primaryGoal: data.primary_goal as GoalId,
    });
  } catch {
    return null;
  }
}

/**
 * Verifies a Chariow sale ID directly against the Chariow Sales API (never trusting URL params alone)
 * and persists its authoritative status into Supabase.
 */
export async function verifyAndSyncChariowSale(saleId: string): Promise<{
  contactId: string | null;
  paidProductCode: OfferCode | null;
}> {
  if (!saleId || !/^[a-zA-Z0-9_-]{6,80}$/.test(saleId)) {
    return { contactId: null, paidProductCode: null };
  }

  const sale = await getChariowSale(saleId);
  if (!sale || !sale.customerEmail || !sale.productId) {
    return { contactId: null, paidProductCode: null };
  }

  const productCode = resolveOfferCodeByProductId(sale.productId);
  if (!productCode) {
    return { contactId: null, paidProductCode: null };
  }

  const { orderStatus, eventType } = normalizeChariowSaleStatus(
    undefined,
    sale.status,
  );

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("record_chariow_order_event", {
      p_email_normalized: normalizeEmail(sale.customerEmail),
      p_first_name: sale.customerFirstName || "Client Bloom",
      p_external_order_id: sale.id,
      p_product_code: productCode,
      p_external_product_id: sale.productId,
      p_amount_minor: Math.round(sale.amount),
      p_currency: sale.currency,
      p_order_status: orderStatus,
      p_event_type: eventType,
      p_external_event_id: `chariow_sale_sync:${sale.id}:${orderStatus}`,
      p_metadata: { source: "sales_api_sync" },
    });

    if (error) {
      console.error("[bloom][orders] Failed to sync sale", {
        code: error.code,
      });
      return { contactId: null, paidProductCode: null };
    }

    const row = Array.isArray(data)
      ? (data[0] as { contact_id?: string } | undefined)
      : (data as { contact_id?: string } | null);

    return {
      contactId: row?.contact_id ?? null,
      paidProductCode: orderStatus === "paid" ? productCode : null,
    };
  } catch {
    return { contactId: null, paidProductCode: null };
  }
}

export async function getVerifiedPaidOrders(
  contactId: string,
): Promise<VerifiedPaidOrder[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select("id, product_code, external_order_id, amount_minor, currency, occurred_at")
      .eq("contact_id", contactId)
      .eq("status", "paid")
      .order("occurred_at", { ascending: true });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id as string,
      productCode: row.product_code as OfferCode,
      externalOrderId: row.external_order_id as string,
      amountMinor: row.amount_minor as number,
      currency: row.currency as string,
      occurredAt: row.occurred_at as string,
    }));
  } catch {
    return [];
  }
}
