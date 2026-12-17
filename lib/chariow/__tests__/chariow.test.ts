import crypto from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  normalizeChariowSaleStatus,
  verifyChariowWebhookSignature,
} from "../webhook";

const mockRpc = vi.fn();
const mockInsert = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseAdminClient: () => ({
    rpc: mockRpc,
    from: () => ({
      insert: mockInsert,
    }),
  }),
}));

vi.mock("@/lib/chariow/client", () => ({
  createChariowCheckout: vi.fn(async () => ({
    ok: true,
    data: {
      checkoutUrl: "https://checkout.chariow.com/session/123",
      step: "payment",
      saleId: "sale_123",
    },
  })),
}));

import { POST as checkoutPost } from "@/app/api/chariow/checkout/route";
import { POST as webhookPost } from "@/app/api/webhooks/chariow/route";

describe("Chariow webhook helpers", () => {
  it("verifies valid sha256 HMAC signature and rejects tampered payload", () => {
    const secret = "chariow_webhook_secret_test_12345";
    const body = JSON.stringify({ event: "successful.sale", data: { id: "s1" } });
    const hex = crypto
      .createHmac("sha256", secret)
      .update(body, "utf8")
      .digest("hex");

    expect(verifyChariowWebhookSignature(body, `sha256=${hex}`, secret)).toBe(
      true,
    );
    expect(
      verifyChariowWebhookSignature(`${body} `, `sha256=${hex}`, secret),
    ).toBe(false);
    expect(verifyChariowWebhookSignature(body, "invalid", secret)).toBe(false);
  });

  it("maps Chariow events and statuses to internal order statuses", () => {
    expect(normalizeChariowSaleStatus("successful.sale", "completed")).toEqual({
      orderStatus: "paid",
      eventType: "order_paid",
    });
    expect(normalizeChariowSaleStatus("failed.payment", "failed")).toEqual({
      orderStatus: "failed",
      eventType: "payment_failed",
    });
    expect(normalizeChariowSaleStatus(undefined, "refunded")).toEqual({
      orderStatus: "refunded",
      eventType: "order_refunded",
    });
  });
});

describe("Chariow API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CHARIOW_API_KEY = "sk_test_123";
    process.env.CHARIOW_WEBHOOK_SECRET = "chariow_webhook_secret_test_12345";
    process.env.CHARIOW_GUIDE_PRODUCT_ID = "prd_guide_01";
    process.env.CHARIOW_CHARISME_PRODUCT_ID = "prd_charisme_02";
    process.env.NEXT_PUBLIC_APP_URL = "https://bloom.example.com";
  });

  it("POST /api/chariow/checkout returns checkoutUrl for valid request", async () => {
    mockInsert.mockResolvedValueOnce({ error: null });

    const req = new NextRequest("http://localhost/api/chariow/checkout", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "10.0.0.10",
      },
      body: JSON.stringify({
        productCode: "guide",
        firstName: "Amina",
        lastName: "Diallo",
        phoneNumber: "0102030405",
        phoneCountryCode: "CI",
        email: "amina@example.com",
      }),
    });

    const res = await checkoutPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.checkoutUrl).toBe("https://checkout.chariow.com/session/123");
  });

  it("POST /api/webhooks/chariow rejects invalid signature and accepts signed Pulse", async () => {
    const payload = JSON.stringify({
      event: "successful.sale",
      data: {
        id: "sale_abc",
        status: "completed",
        amount: 19900,
        currency: "XOF",
        customer: { email: "Amina@Example.com", first_name: "Amina" },
        product: { id: "prd_guide_01" },
      },
    });

    const badReq = new NextRequest("http://localhost/api/webhooks/chariow", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-chariow-signature": "sha256=deadbeef",
      },
      body: payload,
    });
    const badRes = await webhookPost(badReq);
    expect(badRes.status).toBe(403);
    expect(mockRpc).not.toHaveBeenCalled();

    const validHex = crypto
      .createHmac("sha256", process.env.CHARIOW_WEBHOOK_SECRET!)
      .update(payload, "utf8")
      .digest("hex");

    mockRpc.mockResolvedValueOnce({ data: [{ order_id: "o1" }], error: null });

    const goodReq = new NextRequest("http://localhost/api/webhooks/chariow", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-chariow-signature": `sha256=${validHex}`,
        "x-pulse-delivery-id": "deliv_1",
        "x-pulse-event": "successful.sale",
      },
      body: payload,
    });
    const goodRes = await webhookPost(goodReq);
    expect(goodRes.status).toBe(200);
    expect(mockRpc).toHaveBeenCalledWith(
      "record_chariow_order_event",
      expect.objectContaining({
        p_email_normalized: "amina@example.com",
        p_external_order_id: "sale_abc",
        p_product_code: "guide",
        p_order_status: "paid",
      }),
    );
  });
});
