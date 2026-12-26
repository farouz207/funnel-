import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { createSessionToken } from "@/lib/bloom/session-token";

vi.mock("server-only", () => ({}));

const { mockGetTestOrder, mockGetTestChain, mockGetPersonalization, mockGetOffer, mockGetProduct, mockRpc } = vi.hoisted(() => ({
  mockGetTestOrder: vi.fn(),
  mockGetTestChain: vi.fn(),
  mockGetPersonalization: vi.fn(),
  mockGetOffer: vi.fn(),
  mockGetProduct: vi.fn(),
  mockRpc: vi.fn(),
}));

vi.mock("@/lib/bloom/commerce-mode", () => ({ areTestOrdersEnabled: () => true }));
vi.mock("@/lib/bloom/test-orders", () => ({ getTestOrderForSession: mockGetTestOrder, getTestOrderChainForSession: mockGetTestChain }));
vi.mock("@/lib/bloom/personalization-storage", () => ({ getPersonalizationForSession: mockGetPersonalization }));
vi.mock("@/lib/bloom/test-upsells", () => ({ getOrCreateTestUpsellOffer: mockGetOffer }));
vi.mock("@/lib/chariow/client", () => ({ getChariowProduct: mockGetProduct }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseAdminClient: () => ({ rpc: mockRpc }) }));

import { POST } from "../route";

const contactId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const primaryOrderId = "33333333-3333-4333-8333-333333333333";
const upsellOrderId = "44444444-4444-4444-8444-444444444444";
const productId = "prd_54p6et1s";
const upsellProductId = "prd_xliy797i";
const secret = "a-very-strong-test-secret-with-32-chars!!";

function request(action: "accepted" | "declined") {
  const token = createSessionToken({ contactId, sessionId }, secret);
  return new NextRequest("http://localhost/api/test-upsells", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `${BLOOM_SESSION_COOKIE}=${token}`,
      "x-forwarded-for": "10.10.0.30",
    },
    body: JSON.stringify({ parentTestOrderId: primaryOrderId, action }),
  });
}

describe("test upsell decisions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_TEST_ORDERS_ENABLED = "true";
    process.env.BLOOM_PAYMENTS_ENABLED = "false";
    process.env.BLOOM_SESSION_SECRET = secret;
    mockGetTestOrder.mockResolvedValue({
      id: primaryOrderId,
      orderType: "primary",
      upsellPosition: null,
      parentTestOrderId: null,
      productCode: "catalog",
      productId,
      verificationStatus: "verified",
      customer: { email: "amina@example.com" },
    });
    mockGetTestChain.mockResolvedValue([{
      id: primaryOrderId,
      orderType: "primary",
      upsellPosition: null,
      parentTestOrderId: null,
      productCode: "catalog",
      productId,
      verificationStatus: "verified",
    }]);
    mockGetPersonalization.mockResolvedValue({
      contactId,
      sessionId,
      decision: { primary_product_id: productId },
    });
    mockGetOffer.mockResolvedValue({ productId: upsellProductId, productName: "Charisme & Séduction", decisionStatus: "offered" });
    mockGetProduct.mockResolvedValue({ id: upsellProductId, name: "Charisme & Séduction", status: "published" });
  });

  it("accepts one separately verified upsell test order without marking it paid", async () => {
    mockRpc.mockResolvedValue({ data: [{ decision_status: "accepted", test_order_id: upsellOrderId }], error: null });
    const response = await POST(request("accepted"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ decisionStatus: "accepted", testOrderId: upsellOrderId });
    expect(mockRpc).toHaveBeenCalledWith("respond_to_test_upsell_sequential", {
      p_parent_test_order_id: primaryOrderId,
      p_session_id: sessionId,
      p_action: "accepted",
    });
  });

  it("records refusal without creating a second order", async () => {
    mockRpc.mockResolvedValue({ data: [{ decision_status: "declined", test_order_id: null }], error: null });
    const response = await POST(request("declined"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ decisionStatus: "declined", testOrderId: null });
    expect(mockGetProduct).not.toHaveBeenCalled();
    expect(mockRpc).toHaveBeenCalledWith("respond_to_test_upsell_sequential", expect.objectContaining({ p_action: "declined" }));
  });

  it("rejects a product that is no longer published before acceptance", async () => {
    mockGetProduct.mockResolvedValueOnce({ id: upsellProductId, status: "suspended" });
    const response = await POST(request("accepted"));
    expect(response.status).toBe(409);
    expect(mockRpc).not.toHaveBeenCalled();
  });
});
