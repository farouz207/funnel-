/**
 * A live Chariow checkout must return to a public HTTPS origin.
 * Never derive this from the incoming Host header: the return URL is sent to
 * an external payment provider and must be explicitly configured.
 */
export function getPublicAppUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return null;
    if (url.hostname === "localhost" || url.hostname.endsWith(".localhost")) return null;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}
