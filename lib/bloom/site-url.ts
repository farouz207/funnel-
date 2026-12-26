const FALLBACK_SITE_URL = "https://funnel-lemon-tau.vercel.app";

function resolveSiteOrigin() {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL?.trim() || FALLBACK_SITE_URL).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_ORIGIN = resolveSiteOrigin();
