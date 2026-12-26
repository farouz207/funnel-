import { describe, expect, it } from "vitest";
import { calculatePersonalizedDecision } from "./decision-engine";
import { EDUCATIONAL_MODULES } from "./educational-modules";
import { getCatalogProduct, getPrimaryOfferButtonLabel, NEEDS, PRODUCT_CATALOG } from "./product-catalog";
import { NEED_PRODUCT_MAPPINGS } from "./need-product-mapping";
import { PRODUCT_COVER_REGISTRY } from "./product-assets";
import { PRIMARY_SALES_COPY } from "./sales-copy";
import { getBlockerOptions, getContextOptions, getOutcomeOptions } from "./smart-funnel";
import { smartFunnelSubmitSchema } from "./smart-funnel-validation";

describe("personalized funnel catalogue and conditional questions", () => {
  it("maps all twelve needs to one real Chariow id and one educational module", () => {
    expect(NEEDS).toHaveLength(12);
    expect(PRODUCT_CATALOG).toHaveLength(12);
    for (const need of NEEDS) {
      expect(getCatalogProduct(need.productId)?.needId).toBe(need.id);
      const smartModule = EDUCATIONAL_MODULES[need.id];
      expect(smartModule.id).toBe(need.id);
      expect(smartModule.mechanisms).toHaveLength(3);
      expect(smartModule.commonMistakes.length).toBeGreaterThanOrEqual(3);
      expect(smartModule.principles).toHaveLength(3);
      expect(smartModule.practicalAdvice.length).toBeGreaterThanOrEqual(3);
      expect(smartModule.exercise.steps.length).toBeGreaterThanOrEqual(3);
    }
    for (const product of PRODUCT_CATALOG) {
      expect(product.complementaryProductIds.length).toBeGreaterThan(0);
      expect(product.complementaryProductIds).not.toContain(product.id);
      for (const complementaryId of product.complementaryProductIds) {
        expect(getCatalogProduct(complementaryId)).not.toBeNull();
      }
    }
    expect(new Set(PRODUCT_CATALOG.map((product) => product.id)).size).toBe(12);
  });

  it("keeps one exact need, official product, sale page, image, and personalized button mapping for each domain", () => {
    expect(NEED_PRODUCT_MAPPINGS).toHaveLength(12);
    const buttonLabels = new Set<string>();
    for (const need of NEEDS) {
      const mapping = NEED_PRODUCT_MAPPINGS.find((item) => item.needId === need.id);
      const asset = PRODUCT_COVER_REGISTRY[need.productId as keyof typeof PRODUCT_COVER_REGISTRY];
      const salesCopy = PRIMARY_SALES_COPY[need.productId];
      const label = getPrimaryOfferButtonLabel(need.id);
      if (!salesCopy) throw new Error(`Texte de vente manquant pour ${need.id}.`);
      expect(mapping).toMatchObject({
        needId: need.id,
        domain: need.label,
        productId: need.productId,
        officialProductName: asset.productName,
        salesPage: "/parcours/offre",
        imageField: "thumbnail",
        imageUrl: asset.imageUrl,
        priceSource: "Chariow current_price",
      });
      expect(salesCopy.framing.length).toBeGreaterThan(20);
      expect(salesCopy.benefits).toHaveLength(3);
      expect(salesCopy.complementaryNeed.length).toBeGreaterThan(20);
      expect(salesCopy.projection.length).toBeGreaterThan(20);
      expect(label.length).toBeLessThanOrEqual(40);
      expect(buttonLabels.has(label), need.id).toBe(false);
      buttonLabels.add(label);
    }
    expect(buttonLabels.size).toBe(12);
  });

  it("offers different blockers by domain and keeps every Q2/Q3 path answerable", () => {
    expect(getBlockerOptions("confidence").map((item) => item.label)).not.toEqual(
      getBlockerOptions("productivity").map((item) => item.label),
    );
    for (const need of NEEDS) {
      const blockers = getBlockerOptions(need.id);
      const contexts = getContextOptions(need.id);
      expect(blockers.length).toBeGreaterThan(0);
      expect(contexts.length).toBeGreaterThan(0);
      for (const blocker of blockers) {
        for (const context of contexts) {
          expect(getOutcomeOptions(need.id, blocker.id, context.id).length, `${need.id}/${blocker.id}/${context.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("scores all four answers and returns a deterministic product and module for every need", () => {
    for (const need of NEEDS) {
      const blocker = getBlockerOptions(need.id)[0]!;
      const context = getContextOptions(need.id)[0]!;
      const outcome = getOutcomeOptions(need.id, blocker.id, context.id)[0]!;
      const result = calculatePersonalizedDecision({
        primaryNeed: need.id,
        blockerId: blocker.id,
        contextId: context.id,
        outcomeId: outcome.id,
      });
      expect(result.primary_need).toBe(need.id);
      expect(result.primary_product_id).toBe(need.productId);
      expect(result.educational_module_id).toBe(need.id);
      expect(result.secondary_needs).toHaveLength(3);
      expect(result.secondary_product_ids).toHaveLength(3);
      expect(result.score_breakdown[need.id]).toBeGreaterThan(0);
    }
  });

  it("lets the blocker and desired outcome resolve a conflicting first answer", () => {
    const result = calculatePersonalizedDecision({
      primaryNeed: "self_knowledge",
      blockerId: "self_external_expectations",
      contextId: "self_work",
      outcomeId: "self_choices",
    });
    expect(result.primary_need).toBe("confidence");
    expect(result.primary_product_id).toBe("prd_54p6et1s");
    expect(result.recommendation_reason).toContain("Confiance en soi");
  });

  it("uses the third answer to change the secondary domain scores", () => {
    const workContext = calculatePersonalizedDecision({
      primaryNeed: "confidence",
      blockerId: "confidence_comparison",
      contextId: "confidence_work",
      outcomeId: "confidence_action",
    });
    const socialContext = calculatePersonalizedDecision({
      primaryNeed: "confidence",
      blockerId: "confidence_comparison",
      contextId: "confidence_social",
      outcomeId: "confidence_selftrust",
    });
    expect(workContext.score_breakdown.achievement).toBeGreaterThan(socialContext.score_breakdown.achievement);
    expect(socialContext.score_breakdown.charisma).toBeGreaterThan(workContext.score_breakdown.charisma);
  });

  it("rejects an outcome that does not follow the selected blocker and context", () => {
    expect(() => calculatePersonalizedDecision({
      primaryNeed: "self_knowledge",
      blockerId: "self_unclear_needs",
      contextId: "self_work",
      outcomeId: "charisma_presence",
    })).toThrow("incomplètes ou incohérentes");
    expect(smartFunnelSubmitSchema.safeParse({
      firstName: "Amina",
      email: "amina@example.com",
      answers: {
        primaryNeed: "self_knowledge",
        blockerId: "self_unclear_needs",
        contextId: "self_work",
        outcomeId: "charisma_presence",
      },
      idempotencyKey: "3f8bdb4d-e5b0-4e3e-8a0a-7aeb7a6f5001",
      sessionId: "521f90ec-2e93-48ad-b5a3-e53eccf5c260",
    }).success).toBe(false);
  });
});
