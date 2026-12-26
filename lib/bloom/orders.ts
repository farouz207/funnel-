import "server-only";
import { cookies } from "next/headers";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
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
import { getCatalogProduct } from "@/lib/bloom/product-catalog";

export interface VerifiedPaidOrder {
  id: string;
  productCode: OfferCode | "catalog";
  productId: string;
  orderType: "primary" | "upsell";
  upsellPosition: number | null;
  parentOrderId: string | null;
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
  productId: string | null;
  orderType: "primary" | "upsell" | null;
  orderId: string | null;
  saleStatus: string | null;
}> {
  if (!isRealPaymentsEnabled()) {
    return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: null };
  }

  if (!saleId || !/^[a-zA-Z0-9_-]{6,80}$/.test(saleId)) {
    return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: null };
  }

  const sale = await getChariowSale(saleId);
  if (!sale || !sale.customerEmail || !sale.productId) {
    return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: sale?.status ?? null };
  }

  const offerCode = resolveOfferCodeByProductId(sale.productId);
  const metadataOrderType = sale.customMetadata.order_type;
  const catalogTagged = sale.customMetadata.product_code === "catalog"
    || Boolean(sale.customMetadata.personalization_response_id)
    || metadataOrderType === "upsell";
  const productCode = catalogTagged && getCatalogProduct(sale.productId)
    ? "catalog"
    : offerCode ?? (getCatalogProduct(sale.productId) ? "catalog" : null);
  if (!productCode) {
    return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: sale.status };
  }

  const orderType = metadataOrderType === "upsell" ? "upsell" : "primary";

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
      p_metadata: { ...sale.customMetadata, source: "sales_api_sync", order_type: orderType },
    });

    if (error) {
      console.error("[bloom][orders] Failed to sync sale", {
        code: error.code,
      });
      return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: sale.status };
    }

    const row = Array.isArray(data)
      ? (data[0] as { contact_id?: string; order_id?: string } | undefined)
      : (data as { contact_id?: string; order_id?: string } | null);

    return {
      contactId: row?.contact_id ?? null,
      paidProductCode: orderStatus === "paid" && offerCode ? offerCode : null,
      productId: sale.productId,
      orderType,
      orderId: row?.order_id ?? null,
      saleStatus: sale.status,
    };
  } catch {
    return { contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: sale.status };
  }
}

export async function getVerifiedPaidOrders(
  contactId: string,
): Promise<VerifiedPaidOrder[]> {
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select("id, product_code, external_product_id, order_type, upsell_position, parent_order_id, external_order_id, amount_minor, currency, occurred_at")
      .eq("contact_id", contactId)
      .eq("status", "paid")
      .order("occurred_at", { ascending: true });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id as string,
      productCode: row.product_code as OfferCode | "catalog",
      productId: row.external_product_id as string,
      orderType: row.order_type as "primary" | "upsell",
      upsellPosition: row.upsell_position as number | null,
      parentOrderId: row.parent_order_id as string | null,
      externalOrderId: row.external_order_id as string,
      amountMinor: row.amount_minor as number,
      currency: row.currency as string,
      occurredAt: row.occurred_at as string,
    }));
  } catch {
    return [];
  }
}

export async function getPaidOrderForCurrentSession(orderId: string): Promise<VerifiedPaidOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const profile = await getSessionContactProfile();
  if (!profile) return null;
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("id, product_code, external_product_id, order_type, upsell_position, parent_order_id, external_order_id, amount_minor, currency, occurred_at")
      .eq("id", orderId)
      .eq("contact_id", profile.contactId)
      .eq("status", "paid")
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id as string,
      productCode: data.product_code as OfferCode | "catalog",
      productId: data.external_product_id as string,
      orderType: data.order_type as "primary" | "upsell",
      upsellPosition: data.upsell_position as number | null,
      parentOrderId: data.parent_order_id as string | null,
      externalOrderId: data.external_order_id as string,
      amountMinor: data.amount_minor as number,
      currency: data.currency as string,
      occurredAt: data.occurred_at as string,
    };
  } catch {
    return null;
  }
}

export async function getPaidOrderForContact(orderId: string, contactId: string): Promise<VerifiedPaidOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || !/^[0-9a-f-]{36}$/i.test(contactId)) return null;
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("id, product_code, external_product_id, order_type, upsell_position, parent_order_id, external_order_id, amount_minor, currency, occurred_at")
      .eq("id", orderId)
      .eq("contact_id", contactId)
      .eq("status", "paid")
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id as string,
      productCode: data.product_code as OfferCode | "catalog",
      productId: data.external_product_id as string,
      orderType: data.order_type as "primary" | "upsell",
      upsellPosition: data.upsell_position as number | null,
      parentOrderId: data.parent_order_id as string | null,
      externalOrderId: data.external_order_id as string,
      amountMinor: data.amount_minor as number,
      currency: data.currency as string,
      occurredAt: data.occurred_at as string,
    };
  } catch {
    return null;
  }
}

/** Returns only paid rows from one verified initial order through its current paid descendant. */
export async function getPaidOrderChainForCurrentSession(orderId: string): Promise<VerifiedPaidOrder[] | null> {
  const current = await getPaidOrderForCurrentSession(orderId);
  const profile = await getSessionContactProfile();
  if (!current || !profile) return null;
  const reverseChain: VerifiedPaidOrder[] = [];
  const seen = new Set<string>();
  let item: VerifiedPaidOrder | null = current;
  while (item && reverseChain.length <= 4) {
    if (seen.has(item.id) || item.productCode !== "catalog") return null;
    seen.add(item.id);
    reverseChain.push(item);
    if (item.orderType === "primary") {
      if (item.parentOrderId || reverseChain.length > 5) return null;
      const chain = reverseChain.reverse();
      let previousPosition = 0;
      for (let index = 0; index < chain.length; index += 1) {
        const order = chain[index];
        const previous = chain[index - 1];
        if (!order) return null;
        if (index === 0) {
          if (order.orderType !== "primary" || order.upsellPosition !== null) return null;
          continue;
        }
        if (order.orderType !== "upsell" || order.parentOrderId !== previous?.id || !order.upsellPosition || order.upsellPosition <= previousPosition) return null;
        previousPosition = order.upsellPosition;
      }
      return chain;
    }
    if (!item.parentOrderId || !item.upsellPosition || item.upsellPosition < 1 || item.upsellPosition > 4) return null;
    item = await getPaidOrderForContact(item.parentOrderId, profile.contactId);
  }
  return null;
}
