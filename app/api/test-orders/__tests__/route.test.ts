import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { createSessionToken } from "@/lib/bloom/session-token";

vi.mock("server-only", () => ({}));

const {
  mockContactMaybeSingle,
  mockInsertSingle,
  mockExistingOrderMaybeSingle,
  mockUpdatedOrderSingle,
  mockGetChariowProduct,
  mockInsertPayload,
  mockGetPersonalizationForSession,
} = vi.hoisted(() => ({
  mockContactMaybeSingle: vi.fn(),
  mockInsertSingle: vi.fn(),
  mockExistingOrderMaybeSingle: vi.fn(),
  mockUpdatedOrderSingle: vi.fn(),
  mockGetChariowProduct: vi.fn(),
  mockInsertPayload: vi.fn(),
  mockGetPersonalizationForSession: vi.fn(),
}));

vi.mock("@/lib/bloom/personalization-storage", () => ({
  getPersonalizationForSession: mockGetPersonalizationForSession,
}));

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseAdminClient: () => ({
    from: (table: string) => {
      if (table === "contacts") {
        return {
          select: () => ({ eq: () => ({ maybeSingle: mockContactMaybeSingle }) }),
        };
      }
      if (table === "test_orders") {
        return {
          insert: (payload: unknown) => {
            mockInsertPayload(payload);
            return { select: () => ({ single: mockInsertSingle }) };
          },
          select: () => ({
            eq: () => ({ eq: () => ({ maybeSingle: mockExistingOrderMaybeSingle }) }),
          }),
          update: () => ({
            eq: () => ({
              eq: () => ({ select: () => ({ single: mockUpdatedOrderSingle }) }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  }),
}));

vi.mock("@/lib/chariow/client", () => ({
  getChariowProduct: mockGetChariowProduct,
}));

import { POST as createTestOrderPost } from "../route";
import { POST as verifyTestOrderPost } from "../[id]/verify/route";

const contactId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const orderId = "33333333-3333-4333-8333-333333333333";
const sessionSecret = "a-very-strong-test-secret-with-32-chars!!";

function signedCookie() {
  const token = createSessionToken({ contactId, sessionId }, sessionSecret);
  return `${BLOOM_SESSION_COOKIE}=${token}`;
}

const row = {
  id: orderId,
  product_code: "guide",
  chariow_product_id: "prd_guide_01",
  product_name: "Parle Ose Impact",
  product_status: "published",
  product_type: "downloadable",
  quoted_amount: 19900,
  currency: "XOF",
  verification_status: "created",
  payment_status: "not_paid",
  customer_first_name: "Amina",
  customer_last_name: "Diallo",
  customer_email: "amina@example.com",
  created_at: "2026-12-25T00:00:00.000Z",
  verified_at: null,
};

describe("test order routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_PAYMENTS_ENABLED = "false";
    process.env.BLOOM_TEST_ORDERS_ENABLED = "true";
    process.env.BLOOM_SESSION_SECRET = sessionSecret;
    process.env.CHARIOW_GUIDE_PRODUCT_ID = "prd_guide_01";
    process.env.CHARIOW_CHARISME_PRODUCT_ID = "prd_charisme_02";
    mockGetChariowProduct.mockResolvedValue({
      id: "prd_guide_01",
      name: "Parle Ose Impact",
      slug: null,
      description: null,
      type: "downloadable",
      status: "published",
      category: { value: "personal_development", label: "Personal Development" },
      thumbnailUrl: null,
      coverUrl: null,
      priceFormatted: "F CFA 19,900",
      priceValue: 19900,
      currency: "XOF",
      productUrl: null,
    });
    mockGetPersonalizationForSession.mockResolvedValue(null);
  });

  it("creates a separate unpaid simulation tied to the signed session", async () => {
    mockContactMaybeSingle.mockResolvedValueOnce({
      data: {
        id: contactId,
        first_name: "Amina",
        email_normalized: "amina@example.com",
      },
      error: null,
    });
    mockInsertSingle.mockResolvedValueOnce({ data: row, error: null });

    const request = new NextRequest("http://localhost/api/test-orders", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: signedCookie(),
        "x-forwarded-for": "10.10.0.1",
      },
      body: JSON.stringify({ productCode: "guide", lastName: "Diallo" }),
    });

    const response = await createTestOrderPost(request);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      testOrder: {
        id: orderId,
        productCode: "guide",
        productId: "prd_guide_01",
        paymentStatus: "not_paid",
        verificationStatus: "created",
      },
    });
    expect(mockGetChariowProduct).toHaveBeenCalledWith("prd_guide_01");
  });

  it("verifies the Chariow product but keeps the order unpaid", async () => {
    mockExistingOrderMaybeSingle.mockResolvedValueOnce({ data: row, error: null });
    mockUpdatedOrderSingle.mockResolvedValueOnce({
      data: { ...row, verification_status: "verified", verified_at: "2026-12-25T00:01:00.000Z" },
      error: null,
    });

    const request = new NextRequest(`http://localhost/api/test-orders/${orderId}/verify`, {
      method: "POST",
      headers: {
        cookie: signedCookie(),
        "x-forwarded-for": "10.10.0.2",
      },
    });

    const response = await verifyTestOrderPost(request, {
      params: Promise.resolve({ id: orderId }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      testOrder: {
        verificationStatus: "verified",
        paymentStatus: "not_paid",
        productStatus: "published",
      },
    });
    expect(mockGetChariowProduct).toHaveBeenCalledWith("prd_guide_01");
  });

  it("creates a catalog-product test order from its exact Chariow id and never marks it paid", async () => {
    const productId = "prd_54p6et1s";
    mockGetPersonalizationForSession.mockResolvedValueOnce({
      contactId,
      sessionId,
      decision: { primary_product_id: productId },
    });
    mockGetChariowProduct.mockResolvedValueOnce({
      id: productId,
      name: "INCASSABLE",
      slug: "incassable",
      description: "Description vérifiée",
      type: "downloadable",
      status: "published",
      category: null,
      thumbnailUrl: null,
      coverUrl: null,
      priceFormatted: "10 000 FCFA",
      priceValue: 10000,
      currency: "XOF",
      productUrl: null,
    });
    mockContactMaybeSingle.mockResolvedValueOnce({
      data: { id: contactId, first_name: "Amina", email_normalized: "amina@example.com" },
      error: null,
    });
    mockInsertSingle.mockResolvedValueOnce({
      data: { ...row, product_code: "catalog", chariow_product_id: productId, product_name: "INCASSABLE", quoted_amount: 10000 },
      error: null,
    });

    const request = new NextRequest("http://localhost/api/test-orders", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: signedCookie(), "x-forwarded-for": "10.10.0.4" },
      body: JSON.stringify({ productId }),
    });
    const response = await createTestOrderPost(request);

    expect(response.status).toBe(201);
    expect(mockGetChariowProduct).toHaveBeenCalledWith(productId);
    expect(mockInsertPayload).toHaveBeenCalledWith(expect.objectContaining({
      product_code: "catalog",
      chariow_product_id: productId,
      quoted_amount: 10000,
      payment_status: "not_paid",
      mode: "simulation",
    }));
  });

  it("rejects a product id outside the twelve-product recommendation catalogue", async () => {
    const request = new NextRequest("http://localhost/api/test-orders", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: signedCookie(), "x-forwarded-for": "10.10.0.5" },
      body: JSON.stringify({ productId: "prd_unknown123" }),
    });
    const response = await createTestOrderPost(request);
    expect(response.status).toBe(400);
    expect(mockGetChariowProduct).not.toHaveBeenCalled();
  });

  it("does not expose test order creation when test mode is disabled", async () => {
    process.env.BLOOM_TEST_ORDERS_ENABLED = "false";
    const request = new NextRequest("http://localhost/api/test-orders", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: signedCookie(),
        "x-forwarded-for": "10.10.0.3",
      },
      body: JSON.stringify({ productCode: "guide", lastName: "Diallo" }),
    });

    const response = await createTestOrderPost(request);
    expect(response.status).toBe(403);
    expect(mockGetChariowProduct).not.toHaveBeenCalled();
  });
});
