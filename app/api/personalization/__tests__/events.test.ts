import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { createSessionToken } from "@/lib/bloom/session-token";

vi.mock("server-only", () => ({}));

const { mockUpsert, mockGetPersonalization } = vi.hoisted(() => ({
  mockUpsert: vi.fn(),
  mockGetPersonalization: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseAdminClient: () => ({ from: () => ({ upsert: mockUpsert }) }),
}));
vi.mock("@/lib/bloom/personalization-storage", () => ({
  getPersonalizationForCurrentSession: mockGetPersonalization,
}));

import { POST } from "../events/route";

const contactId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const sessionSecret = "a-very-strong-test-secret-with-32-chars!!";

function signedCookie() {
  return `${BLOOM_SESSION_COOKIE}=${createSessionToken({ contactId, sessionId }, sessionSecret)}`;
}

describe("personalization event tracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_SESSION_SECRET = sessionSecret;
    mockUpsert.mockResolvedValue({ error: null });
    mockGetPersonalization.mockResolvedValue({
      responseId: "33333333-3333-4333-8333-333333333333",
      firstName: "Amina",
      contactId,
      sessionId,
      answers: { primaryNeed: "confidence", blockerId: "confidence_judgment", contextId: "confidence_work", outcomeId: "confidence_action" },
      decision: {
        primary_need: "confidence",
        secondary_needs: ["resilience", "charisma", "discipline"],
        primary_product_id: "prd_54p6et1s",
        secondary_product_ids: ["prd_k7csju40", "prd_xliy797i", "prd_mjgnoduw"],
        problem_summary: "Résumé",
        desired_outcome: "Objectif",
        educational_module_id: "confidence",
        recommendation_reason: "Raison",
        score_breakdown: {},
      },
    });
  });

  it("records a complementary product click tied to the verified session", async () => {
    const request = new NextRequest("http://localhost/api/personalization/events", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: signedCookie(), "x-forwarded-for": "10.30.0.1" },
      body: JSON.stringify({ eventType: "recommendation_clicked", productId: "prd_k7csju40" }),
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(mockUpsert).toHaveBeenCalledWith(expect.objectContaining({
      event_type: "recommendation_clicked",
      session_id: sessionId,
      metadata: expect.objectContaining({ product_id: "prd_k7csju40" }),
    }), { onConflict: "external_event_id", ignoreDuplicates: true });
  });

  it("rejects a product unrelated to the main or complementary recommendations", async () => {
    const request = new NextRequest("http://localhost/api/personalization/events", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: signedCookie(), "x-forwarded-for": "10.30.0.2" },
      body: JSON.stringify({ eventType: "recommendation_clicked", productId: "prd_vqzd2xnd" }),
    });
    const response = await POST(request);
    expect(response.status).toBe(409);
    expect(mockUpsert).not.toHaveBeenCalled();
  });
});

