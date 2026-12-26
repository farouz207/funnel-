import { describe, expect, it } from "vitest";
import { PRODUCT_CATALOG } from "@/lib/bloom/product-catalog";
import { getExactProductCoverUrl, PRODUCT_COVER_REGISTRY } from "@/lib/bloom/product-assets";
import {
  getUpsellSalesStory,
  selectNextUpsell,
  UPSELL_PAIR_COPY,
  UPSELL_PRODUCT_IDS_BY_NEED,
  UPSELL_RULES,
} from "@/lib/bloom/upsell-engine";

const EXPECTED_MATRIX: Record<string, readonly string[]> = {
  self_knowledge: ["prd_eyp8iae0", "prd_54p6et1s", "prd_mjgnoduw", "prd_blh5yjvs"],
  confidence: ["prd_xliy797i", "prd_vqzd2xnd", "prd_xbq4d048", "prd_eyp8iae0"],
  resilience: ["prd_mjgnoduw", "prd_eyp8iae0", "prd_54p6et1s", "prd_blh5yjvs"],
  discipline: ["prd_em0o0etu", "prd_k7csju40", "prd_blh5yjvs", "prd_gmy2xm4v"],
  productivity: ["prd_mjgnoduw", "prd_blh5yjvs", "prd_gmy2xm4v", "prd_kiiv88rp"],
  emotional_intelligence: ["prd_xbq4d048", "prd_02fasuix", "prd_54p6et1s", "prd_gmy2xm4v"],
  relationships: ["prd_eyp8iae0", "prd_xliy797i", "prd_vqzd2xnd", "prd_02fasuix"],
  wellbeing: ["prd_eyp8iae0", "prd_em0o0etu", "prd_mjgnoduw", "prd_kiiv88rp"],
  achievement: ["prd_mjgnoduw", "prd_em0o0etu", "prd_k7csju40", "prd_kiiv88rp"],
  meaning: ["prd_02fasuix", "prd_gmy2xm4v", "prd_blh5yjvs", "prd_mjgnoduw"],
  communication: ["prd_54p6et1s", "prd_xliy797i", "prd_xbq4d048", "prd_eyp8iae0"],
  charisma: ["prd_vqzd2xnd", "prd_xbq4d048", "prd_54p6et1s", "prd_eyp8iae0"],
};

describe("upsell sequence and product assets", () => {
  it("keeps one visually audited cover per exact Chariow product ID", () => {
    expect(Object.keys(PRODUCT_COVER_REGISTRY).sort()).toEqual(PRODUCT_CATALOG.map((item) => item.id).sort());
    expect(new Set(Object.values(PRODUCT_COVER_REGISTRY).map((manifest) => manifest.imageUrl)).size).toBe(12);
    for (const [productId, manifest] of Object.entries(PRODUCT_COVER_REGISTRY)) {
      expect(manifest.imageField).toBe("thumbnail");
      expect(["ebook-cover", "promotional-art"]).toContain(manifest.imageRole);
      expect(manifest.productName.trim()).not.toBe("");
      expect(productId.startsWith("prd_")).toBe(true);
    }
  });

  it("only uses the thumbnail registered to the matching product", () => {
    const product = {
      id: "prd_54p6et1s",
      name: "INCASSABLE",
      slug: null,
      description: null,
      type: "downloadable",
      status: "published",
      category: null,
      productUrl: null,
      thumbnailUrl: PRODUCT_COVER_REGISTRY.prd_54p6et1s.imageUrl,
      coverUrl: "https://images.chariowcdn.com/banner.jpg",
      priceFormatted: null,
      priceValue: null,
      currency: null,
      pricingType: "one_time",
      hasVariantPricing: false,
    };
    expect(getExactProductCoverUrl(product.id, product)).toBe(PRODUCT_COVER_REGISTRY.prd_54p6et1s.imageUrl);
    expect(getExactProductCoverUrl("prd_k7csju40", product)).toBeNull();
    expect(getExactProductCoverUrl(product.id, { ...product, thumbnailUrl: null })).toBeNull();
    expect(getExactProductCoverUrl(product.id, { ...product, thumbnailUrl: "https://images.example.com/a.jpg" })).toBeNull();
    expect(getExactProductCoverUrl(product.id, { ...product, name: "Another title" })).toBeNull();
  });

  it("matches the fixed four-product matrix for all twelve primary needs", () => {
    expect(UPSELL_RULES).toHaveLength(12);
    expect(UPSELL_PRODUCT_IDS_BY_NEED).toEqual(EXPECTED_MATRIX);
    for (const rule of UPSELL_RULES) {
      expect(rule.productIds).toHaveLength(4);
      expect(new Set(rule.productIds).size).toBe(4);
      expect(rule.productIds).not.toContain(rule.primaryProductId);
      for (const id of rule.productIds) expect(PRODUCT_CATALOG.some((product) => product.id === id)).toBe(true);
    }
  });

  it("offers exactly one next eligible product in matrix order", () => {
    const primaryProductId = "prd_54p6et1s";
    const matrix = UPSELL_PRODUCT_IDS_BY_NEED.confidence;
    const availableProductIds = [...matrix];
    expect(selectNextUpsell({ primaryProductId, afterPosition: 0, availableProductIds }))
      .toEqual({ productId: matrix[0], position: 1 });
    expect(selectNextUpsell({
      primaryProductId,
      afterPosition: 0,
      availableProductIds,
      ownedProductIds: [matrix[0]],
      alreadyProposedProductIds: [matrix[1]],
    })).toEqual({ productId: matrix[2], position: 3 });
    expect(selectNextUpsell({ primaryProductId, afterPosition: 2, availableProductIds }))
      .toEqual({ productId: matrix[2], position: 3 });
  });

  it("ends when no unowned, unproposed, available candidate remains", () => {
    const matrix = UPSELL_PRODUCT_IDS_BY_NEED.confidence;
    expect(selectNextUpsell({
      primaryProductId: "prd_54p6et1s",
      afterPosition: 0,
      availableProductIds: [...matrix],
      ownedProductIds: [matrix[0], matrix[2]],
      alreadyProposedProductIds: [matrix[1], matrix[3]],
    })).toBeNull();
    expect(selectNextUpsell({ primaryProductId: "prd_54p6et1s", afterPosition: 4, availableProductIds: [...matrix] })).toBeNull();
  });

  it("provides distinct, complete sales copy for all 48 matrix pairs", () => {
    const stories = UPSELL_RULES.flatMap((rule) => rule.productIds.map((upsellProductId) => ({
      primaryProductId: rule.primaryProductId,
      upsellProductId,
      story: getUpsellSalesStory(rule.primaryProductId, upsellProductId, [rule.primaryProductId, "prd_mjgnoduw"]),
    })));
    expect(stories).toHaveLength(48);
    expect(Object.keys(UPSELL_PAIR_COPY)).toHaveLength(48);
    expect(new Set(stories.map(({ story }) => story?.headline)).size).toBe(48);
    for (const { primaryProductId, upsellProductId, story } of stories) {
      expect(story, `${primaryProductId}:${upsellProductId}`).not.toBeNull();
      expect(story!.rationale.trim()).not.toBe("");
      expect(story!.distinction.trim()).not.toBe("");
      expect(story!.projection.trim()).not.toBe("");
      expect(story!.benefits).toHaveLength(3);
      expect(story!.themes.length).toBeGreaterThan(0);
      expect(story!.progression).toContain("Discipline et habitudes");
      expect(story!.copyVersion).toBe("A");
    }
  });
});
