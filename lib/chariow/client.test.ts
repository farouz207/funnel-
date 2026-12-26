import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { hasVerifiedOneTimePrice, listChariowProducts, type ChariowProductSummary } from "./client";

describe("listChariowProducts", () => {
  beforeEach(() => {
    process.env.CHARIOW_API_KEY = "read-only-test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads every cursor page and maps catalog metadata without writing to Chariow", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [
              {
                id: "prd_one",
                name: "Guide test",
                description: "Description produit",
                public_url: "https://chariow.test/products/guide-test",
                type: "downloadable",
                status: "published",
                has_variant_pricing: false,
                category: { value: "personal_development", label: "Personal Development" },
                pricing: {
                  type: "one_time",
                  price: { value: 17000, formatted: "17 000 FCFA", currency: "XOF" },
                  current_price: { value: 19900, formatted: "19 900 FCFA", currency: "XOF" },
                  effective: { value: 18500, formatted: "18 500 FCFA", currency: "XOF" },
                },
              },
            ],
            pagination: { has_more_pages: true, next_cursor: "next-page" },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [
              {
                id: "prd_two",
                name: "Charisme test",
                status: "draft",
                has_variant_pricing: false,
                pricing: { type: "one_time", price: { value: 30000, currency: "XOF" } },
              },
            ],
            pagination: { has_more_pages: false, next_cursor: null },
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const products = await listChariowProducts();

    expect(products).toHaveLength(2);
    expect(products?.[0]).toMatchObject({
      id: "prd_one",
      status: "published",
      description: "Description produit",
      productUrl: "https://chariow.test/products/guide-test",
      priceValue: 19900,
      priceFormatted: "19 900 FCFA",
      pricingType: "one_time",
      hasVariantPricing: false,
      currency: "XOF",
    });
    expect(products?.[1]).toMatchObject({
      id: "prd_two",
      status: "draft",
      priceValue: 30000,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("cursor=next-page");
    expect(fetchMock.mock.calls.every((call) => call[1]?.method === undefined)).toBe(true);
  });
});

describe("hasVerifiedOneTimePrice", () => {
  const baseProduct: ChariowProductSummary = {
    id: "prd_fixed",
    name: "Produit fixe",
    slug: null,
    description: null,
    type: "downloadable",
    status: "published",
    pricingType: "one_time",
    hasVariantPricing: false,
    category: null,
    productUrl: null,
    thumbnailUrl: null,
    coverUrl: null,
    priceFormatted: "10 000 FCFA",
    priceValue: 10000,
    currency: "XOF",
  };

  it("accepts only a current fixed one-time price with a known currency", () => {
    expect(hasVerifiedOneTimePrice(baseProduct)).toBe(true);
    expect(hasVerifiedOneTimePrice({ ...baseProduct, priceValue: null })).toBe(false);
    expect(hasVerifiedOneTimePrice({ ...baseProduct, hasVariantPricing: true })).toBe(false);
    expect(hasVerifiedOneTimePrice({ ...baseProduct, pricingType: "subscription" })).toBe(false);
    expect(hasVerifiedOneTimePrice({ ...baseProduct, currency: null })).toBe(false);
    expect(hasVerifiedOneTimePrice(null)).toBe(false);
  });
});
