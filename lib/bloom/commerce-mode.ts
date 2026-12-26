export type CommerceMode = "test" | "live" | "disabled";

export function isRealPaymentsEnabled(): boolean {
  return process.env.BLOOM_PAYMENTS_ENABLED === "true";
}

export function areTestOrdersEnabled(): boolean {
  if (isRealPaymentsEnabled()) return false;

  const configured = process.env.BLOOM_TEST_ORDERS_ENABLED;
  if (configured === "true") return true;
  if (configured === "false") return false;

  return process.env.NODE_ENV === "development";
}

export function getCommerceMode(): CommerceMode {
  if (isRealPaymentsEnabled()) return "live";
  if (areTestOrdersEnabled()) return "test";
  return "disabled";
}
