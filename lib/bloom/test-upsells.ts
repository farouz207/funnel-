import "server-only";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import type { StoredPersonalization } from "@/lib/bloom/personalization-storage";
import { getTestOrderChainForSession, type TestOrderSummary } from "@/lib/bloom/test-orders";
import { selectNextUpsell, UPSELL_RULES, type UpsellPosition } from "@/lib/bloom/upsell-engine";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";

export type TestUpsellDecisionStatus = "offered" | "accepted" | "declined" | "unavailable";

export interface TestUpsellOffer {
  id: string;
  parentTestOrderId: string;
  rootTestOrderId: string;
  sequencePosition: UpsellPosition;
  productId: string;
  productName: string;
  productStatus: "published";
  productType: string | null;
  quotedAmount: number;
  currency: string;
  decisionStatus: TestUpsellDecisionStatus;
  upsellTestOrderId: string | null;
  copyVersion: "A";
}

interface TestUpsellOfferRow {
  id: string;
  primary_test_order_id: string;
  root_test_order_id: string;
  sequence_position: UpsellPosition;
  product_id: string;
  product_name: string;
  product_status: "published";
  product_type: string | null;
  quoted_amount: number;
  currency: string;
  decision_status: TestUpsellDecisionStatus;
  upsell_test_order_id: string | null;
  copy_version: "A";
}

const OFFER_SELECT = "id, primary_test_order_id, root_test_order_id, sequence_position, product_id, product_name, product_status, product_type, quoted_amount, currency, decision_status, upsell_test_order_id, copy_version";

function serializeOffer(row: TestUpsellOfferRow): TestUpsellOffer {
  return {
    id: row.id,
    parentTestOrderId: row.primary_test_order_id,
    rootTestOrderId: row.root_test_order_id,
    sequencePosition: row.sequence_position,
    productId: row.product_id,
    productName: row.product_name,
    productStatus: row.product_status,
    productType: row.product_type,
    quotedAmount: row.quoted_amount,
    currency: row.currency,
    decisionStatus: row.decision_status,
    upsellTestOrderId: row.upsell_test_order_id,
    copyVersion: row.copy_version,
  };
}

export async function getTestUpsellOffer(parentTestOrderId: string, sessionId: string): Promise<TestUpsellOffer | null> {
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("test_upsell_offers")
      .select(OFFER_SELECT)
      .eq("primary_test_order_id", parentTestOrderId)
      .eq("session_id", sessionId)
      .order("sequence_position", { ascending: false })
      .limit(1)
      .maybeSingle();
    return error || !data ? null : serializeOffer(data as TestUpsellOfferRow);
  } catch {
    return null;
  }
}

export async function getOwnedProductIds(contactId: string): Promise<string[]> {
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("external_product_id")
      .eq("contact_id", contactId)
      .eq("status", "paid");
    return error || !data ? [] : data.map((row) => row.external_product_id as string);
  } catch {
    return [];
  }
}

export async function getOrCreateTestUpsellOffer(
  parentOrder: TestOrderSummary,
  personalization: StoredPersonalization,
): Promise<TestUpsellOffer | null> {
  if (parentOrder.orderType !== "primary" && parentOrder.orderType !== "upsell") return null;
  if (parentOrder.productCode !== "catalog" || parentOrder.verificationStatus !== "verified") return null;

  const chain = await getTestOrderChainForSession(parentOrder.id, personalization.sessionId);
  const root = chain?.[0];
  if (
    !chain
    || chain.at(-1)?.id !== parentOrder.id
    || !root
    || root.orderType !== "primary"
    || root.productId !== personalization.decision.primary_product_id
  ) return null;

  const existing = await getTestUpsellOffer(parentOrder.id, personalization.sessionId);
  if (existing && existing.decisionStatus !== "unavailable") return existing;

  const afterPosition = existing?.sequencePosition ?? parentOrder.upsellPosition ?? 0;
  const rule = UPSELL_RULES.find((item) => item.primaryProductId === root.productId);
  if (!rule) return null;
  const alreadyProposed = new Set<string>();
  try {
    const { data } = await getSupabaseAdminClient()
      .from("test_upsell_offers")
      .select("product_id")
      .eq("root_test_order_id", root.id)
      .eq("session_id", personalization.sessionId);
    for (const row of data ?? []) alreadyProposed.add(row.product_id as string);
  } catch {
    return null;
  }

  const [ownedProductIds, products] = await Promise.all([
    getOwnedProductIds(personalization.contactId),
    Promise.all(rule.productIds.map((id) => getChariowProduct(id))),
  ]);
  const availableProductIds = products.flatMap((product, index) => {
    const id = rule.productIds[index];
    if (!id) return [];
    const entry = id ? getCatalogProduct(id) : null;
    const mapping = entry ? getNeedProductMapping(entry.needId) : null;
    return product && id && product.id === id && product.name === mapping?.officialProductName
      && product.status === "published" && hasVerifiedOneTimePrice(product) ? [id] : [];
  });
  const candidate = selectNextUpsell({
    primaryProductId: root.productId,
    afterPosition,
    ownedProductIds: [...ownedProductIds, ...chain.map((item) => item.productId)],
    alreadyProposedProductIds: [...alreadyProposed],
    availableProductIds,
    rules: [rule],
  });
  if (!candidate) return null;

  const product = products.find((item) => item?.id === candidate.productId);
  const entry = getCatalogProduct(candidate.productId);
  if (!product || !hasVerifiedOneTimePrice(product) || product.status !== "published" || !entry) return null;

  try {
    const { data, error } = await getSupabaseAdminClient().from("test_upsell_offers").upsert({
      session_id: personalization.sessionId,
      contact_id: personalization.contactId,
      primary_test_order_id: parentOrder.id,
      root_test_order_id: root.id,
      sequence_position: candidate.position,
      product_id: product.id,
      product_name: product.name,
      product_status: product.status,
      product_type: product.type,
      quoted_amount: product.priceValue,
      currency: product.currency,
      decision_status: "offered",
      copy_version: "A",
    }, { onConflict: "primary_test_order_id,sequence_position", ignoreDuplicates: true }).select(OFFER_SELECT).maybeSingle();
    if (error) return null;
    if (data) return serializeOffer(data as TestUpsellOfferRow);
    return getTestUpsellOffer(parentOrder.id, personalization.sessionId);
  } catch {
    return null;
  }
}
