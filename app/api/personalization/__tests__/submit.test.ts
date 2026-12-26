import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const { mockRpc } = vi.hoisted(() => ({ mockRpc: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseAdminClient: () => ({ rpc: mockRpc }) }));

import { POST } from "../submit/route";

const input = {
  firstName: "Amina",
  email: "Amina@Example.com",
  marketingConsent: false,
  answers: {
    primaryNeed: "confidence",
    blockerId: "confidence_judgment",
    contextId: "confidence_work",
    outcomeId: "confidence_action",
  },
  idempotencyKey: "3f8bdb4d-e5b0-4e3e-8a0a-7aeb7a6f5001",
  sessionId: "521f90ec-2e93-48ad-b5a3-e53eccf5c260",
  attribution: { utm_source: "newsletter" },
};

describe("personalization submission route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_SESSION_SECRET = "a-very-strong-test-secret-with-32-chars!!";
    mockRpc.mockResolvedValue({ data: [{
      contact_id: "11111111-1111-4111-8111-111111111111",
      response_id: "22222222-2222-4222-8222-222222222222",
      first_name: "Amina",
      already_processed: false,
      decision_result: { primary_need: "confidence", primary_product_id: "prd_54p6et1s" },
    }], error: null });
  });

  it("persists four answers and the deterministic result, then signs the session cookie", async () => {
    const request = new NextRequest("http://localhost/api/personalization/submit", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.22.0.1" },
      body: JSON.stringify(input),
    });
    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({ responseId: "22222222-2222-4222-8222-222222222222", decision: { primary_need: "confidence" } });
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(mockRpc).toHaveBeenCalledWith("submit_smart_funnel", expect.objectContaining({
      p_email_normalized: "amina@example.com",
      p_answers: input.answers,
      p_decision_result: expect.objectContaining({ primary_product_id: "prd_54p6et1s", educational_module_id: "confidence" }),
      p_session_id: input.sessionId,
      p_marketing_consent: false,
    }));
  });

  it("rejects conditional answers that do not follow the selected need", async () => {
    const request = new NextRequest("http://localhost/api/personalization/submit", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.22.0.2" },
      body: JSON.stringify({ ...input, answers: { ...input.answers, outcomeId: "meaning_values" } }),
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("explains when the database migration is missing", async () => {
    mockRpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST202" } });
    const request = new NextRequest("http://localhost/api/personalization/submit", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.22.0.3" },
      body: JSON.stringify(input),
    });
    const response = await POST(request);
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain("service d’enregistrement n’est pas encore disponible");
  });
});

