import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { BLOOM_SESSION_COOKIE } from "@/lib/bloom/cookies";
import { createSessionToken } from "@/lib/bloom/session-token";

const mockRpc = vi.fn();
const mockUpsert = vi.fn();
const mockInsert = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseAdminClient: () => ({
    rpc: mockRpc,
    from: (table: string) => {
      if (table === "events") {
        return { upsert: mockUpsert };
      }
      if (table === "privacy_requests") {
        return { insert: mockInsert };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  }),
}));

import { POST as submitPost } from "../funnel/submit/route";
import { POST as trackPost } from "../events/track/route";
import { POST as privacyPost } from "../privacy/request/route";

describe("API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.BLOOM_SESSION_SECRET = "test-secret-with-at-least-32-characters";
    process.env.NEXT_PUBLIC_POLICY_VERSION = "v1.0";
  });

  it("POST /api/funnel/submit saves via RPC, sets HttpOnly cookie, and returns modular message without free text", async () => {
    mockRpc.mockResolvedValueOnce({
      data: [
        {
          contact_id: "11111111-1111-4111-8111-111111111111",
          response_id: "33333333-3333-4333-8333-333333333333",
          first_name: "Amina",
          already_processed: false,
        },
      ],
      error: null,
    });

    const req = new NextRequest("http://localhost/api/funnel/submit", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "10.0.0.1",
      },
      body: JSON.stringify({
        firstName: "Amina",
        email: "Amina@Example.com",
        marketingConsent: true,
        difficulties: ["fear_judgment"],
        situations: ["public_speaking"],
        primaryGoal: "speak_with_assurance",
        personalNote: "SECRET_FREE_TEXT_SHOULD_NOT_ECHO",
        idempotencyKey: "44444444-4444-4444-8444-444444444444",
        sessionId: "22222222-2222-4222-8222-222222222222",
      }),
    });

    const res = await submitPost(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.message.heading).toBe("Merci pour ta confiance, Amina.");
    expect(JSON.stringify(json)).not.toContain(
      "SECRET_FREE_TEXT_SHOULD_NOT_ECHO",
    );

    const setCookie = res.headers.get("set-cookie");
    expect(setCookie).toContain(`${BLOOM_SESSION_COOKIE}=`);
    expect(setCookie).toContain("HttpOnly");
  });

  it("POST /api/funnel/submit blocks honeypot submissions without calling Supabase", async () => {
    const req = new NextRequest("http://localhost/api/funnel/submit", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify({
        firstName: "Bot",
        email: "bot@example.com",
        marketingConsent: false,
        difficulties: ["fear_judgment"],
        situations: ["public_speaking"],
        primaryGoal: "speak_with_assurance",
        idempotencyKey: "55555555-5555-4555-8555-555555555555",
        sessionId: "66666666-6666-4666-8666-666666666666",
        website: "https://spam.example",
      }),
    });

    const res = await submitPost(req);
    expect(res.status).toBe(400);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("POST /api/events/track verifies signed cookie and deduplicates by external_event_id", async () => {
    mockUpsert.mockResolvedValueOnce({ error: null });

    const token = createSessionToken(
      {
        contactId: "11111111-1111-4111-8111-111111111111",
        sessionId: "22222222-2222-4222-8222-222222222222",
      },
      process.env.BLOOM_SESSION_SECRET!,
    );

    const req = new NextRequest("http://localhost/api/events/track", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "10.0.0.3",
        cookie: `${BLOOM_SESSION_COOKIE}=${token}`,
      },
      body: JSON.stringify({
        eventType: "webinar_started",
        sessionId: "22222222-2222-4222-8222-222222222222",
      }),
    });

    const res = await trackPost(req);
    expect(res.status).toBe(204);
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        contact_id: "11111111-1111-4111-8111-111111111111",
        event_type: "webinar_started",
        external_event_id:
          "webinar_started:22222222-2222-4222-8222-222222222222",
      }),
      { onConflict: "external_event_id", ignoreDuplicates: true },
    );
  });

  it("POST /api/privacy/request inserts normalized email and returns 201", async () => {
    mockInsert.mockResolvedValueOnce({ error: null });

    const req = new NextRequest("http://localhost/api/privacy/request", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "10.0.0.4",
      },
      body: JSON.stringify({
        email: "  USER@Example.com ",
        requestType: "deletion",
        details: "Merci de supprimer mes données.",
      }),
    });

    const res = await privacyPost(req);
    expect(res.status).toBe(201);
    expect(mockInsert).toHaveBeenCalledWith({
      email_normalized: "user@example.com",
      request_type: "deletion",
      details: "Merci de supprimer mes données.",
    });
  });
});
