import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const { mockProfile, mockPaidChain, mockTestChain, mockLiveOffer, mockTestOffer, mockUpsert } = vi.hoisted(() => ({
  mockProfile: vi.fn(),
  mockPaidChain: vi.fn(),
  mockTestChain: vi.fn(),
  mockLiveOffer: vi.fn(),
  mockTestOffer: vi.fn(),
  mockUpsert: vi.fn(),
}));

vi.mock("@/lib/bloom/commerce-mode", () => ({
  areTestOrdersEnabled: () => true,
  isRealPaymentsEnabled: () => process.env.BLOOM_PAYMENTS_ENABLED === "true",
}));
vi.mock("@/lib/bloom/orders", () => ({
  getPaidOrderChainForCurrentSession: mockPaidChain,
  getSessionContactProfile: mockProfile,
}));
vi.mock("@/lib/bloom/live-upsells", () => ({ getLiveUpsellOffer: mockLiveOffer }));
vi.mock("@/lib/bloom/test-orders", () => ({ getTestOrderChainForCurrentSession: mockTestChain }));
vi.mock("@/lib/bloom/test-upsells", () => ({ getTestUpsellOffer: mockTestOffer }));
vi.mock("@/lib/supabase/server", () => ({
  getSupabaseAdminClient: () => ({ from: () => ({ upsert: mockUpsert }) }),
}));

import { POST } from "../route";

const parentOrderId = "33333333-3333-4333-8333-333333333333";
const eventId = "55555555-5555-4555-8555-555555555555";
const rootProductId = "prd_54p6et1s";
const productId = "prd_xliy797i";

function request(overrides: Record<string, unknown> = {}) {
  return new NextRequest("http://localhost/api/upsell/track", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "10.10.0.40" },
    body: JSON.stringify({
      action: "page_view",
      eventId,
      parentOrderId,
      isTest: false,
      productId,
      sequencePosition: 1,
      copyVersion: "A",
      ...overrides,
    }),
  });
}

describe("upsell analytics tracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_PAYMENTS_ENABLED = "true";
    mockProfile.mockResolvedValue({ contactId: "11111111-1111-4111-8111-111111111111", sessionId: "22222222-2222-4222-8222-222222222222" });
    mockPaidChain.mockResolvedValue([{ id: parentOrderId, productId: rootProductId }]);
    mockTestChain.mockResolvedValue([{ id: parentOrderId, productId: rootProductId }]);
    mockLiveOffer.mockResolvedValue({ productId, sequencePosition: 1, copyVersion: "A" });
    mockTestOffer.mockResolvedValue({ productId, sequencePosition: 1, copyVersion: "A" });
    mockUpsert.mockResolvedValue({ error: null });
  });

  it("records live offer views with the tested product pair and copy version", async () => {
    const response = await POST(request());
    expect(response.status).toBe(204);
    expect(mockUpsert).toHaveBeenCalledWith(expect.objectContaining({
      event_type: "upsell_page_view",
      metadata: expect.objectContaining({ mode: "live", root_product_id: rootProductId, product_id: productId, copy_version: "A" }),
    }), expect.objectContaining({ onConflict: "external_event_id", ignoreDuplicates: true }));
  });

  it("keeps simulated events separate from live conversion metrics", async () => {
    const response = await POST(request({ isTest: true, action: "accept_click" }));
    expect(response.status).toBe(204);
    expect(mockUpsert).toHaveBeenCalledWith(expect.objectContaining({
      event_type: "test_upsell_accept_click",
      metadata: expect.objectContaining({ mode: "test" }),
    }), expect.anything());
    expect(mockPaidChain).not.toHaveBeenCalled();
  });

  it("rejects a client event that does not match the persisted offer", async () => {
    mockLiveOffer.mockResolvedValueOnce({ productId: "prd_kiiv88rp", sequencePosition: 1, copyVersion: "A" });
    const response = await POST(request());
    expect(response.status).toBe(404);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("does not record live upsell events while real payments are disabled", async () => {
    process.env.BLOOM_PAYMENTS_ENABLED = "false";
    const response = await POST(request());
    expect(response.status).toBe(403);
    expect(mockLiveOffer).not.toHaveBeenCalled();
    expect(mockUpsert).not.toHaveBeenCalled();
  });
});
