import crypto from "node:crypto";

export type BloomOrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export function verifyChariowWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) {
    return false;
  }

  const [prefix, providedHex] = signatureHeader.split("=");
  if (prefix !== "sha256" || !providedHex) {
    return false;
  }

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(providedHex.toLowerCase(), "utf8");
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function normalizeChariowSaleStatus(
  rawEvent: string | undefined,
  rawStatus: string | undefined,
): { orderStatus: BloomOrderStatus; eventType: string } {
  const evt = (rawEvent || "").toLowerCase();
  const status = (rawStatus || "").toLowerCase();

  if (
    evt.includes("successful") ||
    status === "completed" ||
    status === "settled" ||
    status === "paid" ||
    status === "succeeded"
  ) {
    return { orderStatus: "paid", eventType: "order_paid" };
  }

  if (evt.includes("failed") || status === "failed") {
    return { orderStatus: "failed", eventType: "payment_failed" };
  }

  if (evt.includes("refund") || status === "refunded") {
    return { orderStatus: "refunded", eventType: "order_refunded" };
  }

  if (evt.includes("cancel") || status === "cancelled" || status === "canceled") {
    return { orderStatus: "cancelled", eventType: "order_cancelled" };
  }

  return { orderStatus: "pending", eventType: "order_pending" };
}
