import "server-only";
import { cookies } from "next/headers";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { areTestOrdersEnabled } from "@/lib/bloom/commerce-mode";
import { verifySessionToken } from "@/lib/bloom/session-token";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import type { OfferCode } from "@/lib/bloom/offers";

export type TestOrderVerificationStatus =
  | "created"
  | "verified"
  | "unavailable";

export interface TestOrderSummary {
  id: string;
  orderType: "primary" | "upsell";
  upsellPosition: number | null;
  parentTestOrderId: string | null;
  productCode: OfferCode | "catalog";
  productId: string;
  productName: string;
  productStatus: string;
  productType: string | null;
  quotedAmount: number | null;
  currency: string;
  verificationStatus: TestOrderVerificationStatus;
  paymentStatus: "not_paid";
  customer: {
    firstName: string;
    lastName: string | null;
    email: string;
  };
  createdAt: string;
  verifiedAt: string | null;
}

export interface TestOrderRow {
  id: string;
  order_type: "primary" | "upsell";
  upsell_position: number | null;
  parent_test_order_id: string | null;
  product_code: OfferCode | "catalog";
  chariow_product_id: string;
  product_name: string;
  product_status: string;
  product_type: string | null;
  quoted_amount: number | null;
  currency: string;
  verification_status: TestOrderVerificationStatus;
  payment_status: "not_paid";
  customer_first_name: string;
  customer_last_name: string | null;
  customer_email: string;
  created_at: string;
  verified_at: string | null;
}

export const TEST_ORDER_SELECT =
  "id, order_type, upsell_position, parent_test_order_id, product_code, chariow_product_id, product_name, product_status, product_type, quoted_amount, currency, verification_status, payment_status, customer_first_name, customer_last_name, customer_email, created_at, verified_at";

export function serializeTestOrder(row: TestOrderRow): TestOrderSummary {
  return {
    id: row.id,
    orderType: row.order_type ?? "primary",
    upsellPosition: row.upsell_position ?? null,
    parentTestOrderId: row.parent_test_order_id ?? null,
    productCode: row.product_code,
    productId: row.chariow_product_id,
    productName: row.product_name,
    productStatus: row.product_status,
    productType: row.product_type,
    quotedAmount: row.quoted_amount,
    currency: row.currency,
    verificationStatus: row.verification_status,
    paymentStatus: "not_paid",
    customer: {
      firstName: row.customer_first_name,
      lastName: row.customer_last_name,
      email: row.customer_email,
    },
    createdAt: row.created_at,
    verifiedAt: row.verified_at,
  };
}

export async function getTestOrderForSession(
  orderId: string,
  sessionId: string,
): Promise<TestOrderSummary | null> {
  if (!areTestOrdersEnabled() || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return null;
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("test_orders")
      .select(TEST_ORDER_SELECT)
      .eq("id", orderId)
      .eq("session_id", sessionId)
      .maybeSingle();

    if (error || !data) return null;
    return serializeTestOrder(data as TestOrderRow);
  } catch {
    return null;
  }
}

export async function getTestOrderForCurrentSession(
  orderId: string,
): Promise<TestOrderSummary | null> {
  if (!areTestOrdersEnabled()) return null;

  const secret = process.env.BLOOM_SESSION_SECRET;
  if (!secret || secret.length < 16) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(BLOOM_SESSION_COOKIE)?.value;
  const verified = verifySessionToken(token, secret);
  if (!verified) return null;

  return getTestOrderForSession(orderId, verified.sessionId);
}

/** Returns the verified purchase chain from its primary test order through `orderId`. */
export async function getTestOrderChainForSession(
  orderId: string,
  sessionId: string,
): Promise<TestOrderSummary[] | null> {
  const reverseChain: TestOrderSummary[] = [];
  const seen = new Set<string>();
  let currentId: string | null = orderId;

  while (currentId && reverseChain.length <= 4) {
    if (seen.has(currentId)) return null;
    seen.add(currentId);
    const order = await getTestOrderForSession(currentId, sessionId);
    if (!order || order.verificationStatus !== "verified" || order.productCode !== "catalog") return null;
    reverseChain.push(order);
    if (order.orderType === "primary") {
      if (order.parentTestOrderId || reverseChain.length > 5) return null;
      const chain = reverseChain.reverse();
      let previousPosition = 0;
      for (let index = 0; index < chain.length; index += 1) {
        const item = chain[index];
        const previous = chain[index - 1];
        if (!item) return null;
        if (index === 0) {
          if (item.orderType !== "primary" || item.upsellPosition !== null) return null;
          continue;
        }
        if (item.orderType !== "upsell" || item.parentTestOrderId !== previous?.id || !item.upsellPosition || item.upsellPosition <= previousPosition) return null;
        previousPosition = item.upsellPosition;
      }
      return chain;
    }
    if (!order.parentTestOrderId || !order.upsellPosition || order.upsellPosition < 1 || order.upsellPosition > 4) return null;
    currentId = order.parentTestOrderId;
  }
  return null;
}

export async function getTestOrderChainForCurrentSession(orderId: string): Promise<TestOrderSummary[] | null> {
  if (!areTestOrdersEnabled()) return null;
  const secret = process.env.BLOOM_SESSION_SECRET;
  if (!secret || secret.length < 16) return null;
  const cookieStore = await cookies();
  const verified = verifySessionToken(cookieStore.get(BLOOM_SESSION_COOKIE)?.value, secret);
  return verified ? getTestOrderChainForSession(orderId, verified.sessionId) : null;
}
