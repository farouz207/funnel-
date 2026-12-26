import "server-only";
import type { VerifiedPaidOrder } from "@/lib/bloom/orders";
import { getPaidOrderChainForCurrentSession } from "@/lib/bloom/orders";
import type { StoredPersonalization } from "@/lib/bloom/personalization-storage";
import { UPSELL_RULES, selectNextUpsell, type UpsellPosition } from "@/lib/bloom/upsell-engine";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";
import { getOwnedProductIds } from "@/lib/bloom/test-upsells";

export interface LiveUpsellOffer {
  id: string;
  parentOrderId: string;
  rootOrderId: string;
  sequencePosition: UpsellPosition;
  productId: string;
  productName: string;
  productType: string | null;
  quotedAmount: number;
  currency: string;
  decisionStatus: "offered" | "checkout_started" | "accepted" | "declined" | "unavailable";
  externalUpsellSaleId: string | null;
  checkoutUrl: string | null;
  copyVersion: "A";
}

interface LiveUpsellOfferRow {
  id: string;
  primary_order_id: string;
  root_order_id: string;
  sequence_position: UpsellPosition;
  product_id: string;
  product_name: string;
  product_type: string | null;
  quoted_amount: number;
  currency: string;
  decision_status: LiveUpsellOffer["decisionStatus"];
  external_upsell_sale_id: string | null;
  checkout_url: string | null;
  copy_version: "A";
}

const OFFER_SELECT = "id, primary_order_id, root_order_id, sequence_position, product_id, product_name, product_type, quoted_amount, currency, decision_status, external_upsell_sale_id, checkout_url, copy_version";

function serialize(row: LiveUpsellOfferRow): LiveUpsellOffer {
  return {
    id: row.id,
    parentOrderId: row.primary_order_id,
    rootOrderId: row.root_order_id,
    sequencePosition: row.sequence_position,
    productId: row.product_id,
    productName: row.product_name,
    productType: row.product_type,
    quotedAmount: row.quoted_amount,
    currency: row.currency,
    decisionStatus: row.decision_status,
    externalUpsellSaleId: row.external_upsell_sale_id,
    checkoutUrl: row.checkout_url,
    copyVersion: row.copy_version,
  };
}

export async function getLiveUpsellOffer(parentOrderId: string): Promise<LiveUpsellOffer | null> {
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("upsell_offers")
      .select(OFFER_SELECT)
      .eq("primary_order_id", parentOrderId)
      .order("sequence_position", { ascending: false })
      .limit(1)
      .maybeSingle();
    return error || !data ? null : serialize(data as LiveUpsellOfferRow);
  } catch {
    return null;
  }
}

export async function getOrCreateLiveUpsellOffer(
  parentOrder: VerifiedPaidOrder,
  personalization: StoredPersonalization,
): Promise<LiveUpsellOffer | null> {
  if (parentOrder.productCode !== "catalog" || (parentOrder.orderType !== "primary" && parentOrder.orderType !== "upsell")) return null;
  const chain = await getPaidOrderChainForCurrentSession(parentOrder.id);
  const root = chain?.[0];
  if (
    !chain
    || chain.at(-1)?.id !== parentOrder.id
    || !root
    || root.orderType !== "primary"
    || root.productId !== personalization.decision.primary_product_id
  ) return null;

  const existing = await getLiveUpsellOffer(parentOrder.id);
  if (existing && existing.decisionStatus !== "unavailable") return existing;

  const afterPosition = existing?.sequencePosition ?? parentOrder.upsellPosition ?? 0;
  const rule = UPSELL_RULES.find((item) => item.primaryProductId === root.productId);
  if (!rule) return null;
  const alreadyProposed = new Set<string>();
  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("upsell_offers")
      .select("product_id")
      .eq("root_order_id", root.id);
    if (error) return null;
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
    const entry = getCatalogProduct(id);
    const mapping = entry ? getNeedProductMapping(entry.needId) : null;
    return product && product.id === id && product.name === mapping?.officialProductName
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
  if (!product || product.status !== "published" || !hasVerifiedOneTimePrice(product) || !entry) return null;

  try {
    const { data, error } = await getSupabaseAdminClient().from("upsell_offers").upsert({
      contact_id: personalization.contactId,
      primary_order_id: parentOrder.id,
      root_order_id: root.id,
      sequence_position: candidate.position,
      product_id: product.id,
      product_name: product.name,
      product_status: product.status,
      product_type: product.type,
      quoted_amount: product.priceValue,
      currency: product.currency,
      decision_status: "offered",
      copy_version: "A",
    }, { onConflict: "primary_order_id,sequence_position", ignoreDuplicates: true }).select(OFFER_SELECT).maybeSingle();
    if (error) return null;
    if (data) return serialize(data as LiveUpsellOfferRow);
    return getLiveUpsellOffer(parentOrder.id);
  } catch {
    return null;
  }
}
