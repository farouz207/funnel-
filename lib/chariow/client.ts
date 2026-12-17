import "server-only";

const CHARIOW_API_BASE = "https://api.chariow.com/v1";

export interface ChariowProductSummary {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  coverUrl: string | null;
  priceFormatted: string | null;
  priceValue: number | null;
  currency: string | null;
}

export interface ChariowCheckoutResult {
  checkoutUrl: string;
  step: string;
  saleId: string | null;
}

export interface ChariowSaleSummary {
  id: string;
  status: string;
  amount: number;
  currency: string;
  customerEmail: string | null;
  customerFirstName: string | null;
  productId: string | null;
}

function getChariowApiKey(): string | null {
  const key = process.env.CHARIOW_API_KEY;
  return key && key.trim().length > 0 ? key.trim() : null;
}

function unwrapData<T>(payload: unknown): T | null {
  if (!payload || typeof payload !== "object") return null;
  if ("data" in payload && (payload as { data?: unknown }).data) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function getChariowProduct(
  productId: string,
): Promise<ChariowProductSummary | null> {
  const apiKey = getChariowApiKey();
  if (!apiKey || !productId) return null;

  try {
    const res = await fetch(
      `${CHARIOW_API_BASE}/products/${encodeURIComponent(productId)}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        next: { revalidate: 300 },
      },
    );

    if (!res.ok) return null;

    const raw = (await res.json()) as unknown;
    const product = unwrapData<{
      id?: string;
      name?: string;
      pictures?: { thumbnail?: string | null; cover?: string | null };
      pricing?: {
        effective?: {
          value?: number;
          formatted?: string;
          currency?: string;
        };
        price?: {
          value?: number;
          formatted?: string;
          currency?: string;
        };
      };
    }>(raw);

    if (!product?.id) return null;

    const pricingTier = product.pricing?.effective ?? product.pricing?.price;

    return {
      id: product.id,
      name: product.name || "",
      thumbnailUrl: product.pictures?.thumbnail ?? null,
      coverUrl: product.pictures?.cover ?? null,
      priceFormatted: pricingTier?.formatted ?? null,
      priceValue:
        typeof pricingTier?.value === "number" ? pricingTier.value : null,
      currency: pricingTier?.currency ?? null,
    };
  } catch {
    return null;
  }
}

export async function createChariowCheckout(params: {
  productId: string;
  email: string;
  firstName: string;
  lastName?: string;
  redirectUrl: string;
}): Promise<
  | { ok: true; data: ChariowCheckoutResult }
  | { ok: false; status: number; message: string }
> {
  const apiKey = getChariowApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      message: "Clé API Chariow non configurée.",
    };
  }

  try {
    const body: Record<string, unknown> = {
      product_id: params.productId,
      email: params.email,
      first_name: params.firstName,
      redirect_url: params.redirectUrl,
    };

    if (params.lastName && params.lastName.trim().length > 0) {
      body.last_name = params.lastName.trim();
    }

    const res = await fetch(`${CHARIOW_API_BASE}/checkout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const raw = (await res.json().catch(() => null)) as unknown;
    if (!res.ok) {
      console.error("[bloom][chariow-checkout] Upstream error", {
        status: res.status,
      });
      return {
        ok: false,
        status: 502,
        message: "Impossible d’initialiser le paiement Chariow pour le moment.",
      };
    }

    const data = unwrapData<{
      checkout_url?: string;
      step?: string;
      sale?: { id?: string };
      sale_id?: string;
    }>(raw);

    const checkoutUrl = data?.checkout_url;
    if (!checkoutUrl) {
      return {
        ok: false,
        status: 502,
        message: "Réponse Chariow incomplète lors de la création du paiement.",
      };
    }

    return {
      ok: true,
      data: {
        checkoutUrl,
        step: data?.step || "payment",
        saleId: data?.sale?.id || data?.sale_id || null,
      },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Erreur réseau lors de la connexion à Chariow.",
    };
  }
}

export async function getChariowSale(
  saleId: string,
): Promise<ChariowSaleSummary | null> {
  const apiKey = getChariowApiKey();
  if (!apiKey || !saleId) return null;

  try {
    const res = await fetch(
      `${CHARIOW_API_BASE}/sales/${encodeURIComponent(saleId)}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!res.ok) return null;

    const raw = (await res.json()) as unknown;
    const sale = unwrapData<{
      id?: string;
      status?: string;
      amount?: number;
      currency?: string;
      customer?: { email?: string; first_name?: string };
      product?: { id?: string };
    }>(raw);

    if (!sale?.id) return null;

    return {
      id: sale.id,
      status: sale.status || "pending",
      amount: typeof sale.amount === "number" ? sale.amount : 0,
      currency: sale.currency || "XOF",
      customerEmail: sale.customer?.email ?? null,
      customerFirstName: sale.customer?.first_name ?? null,
      productId: sale.product?.id ?? null,
    };
  } catch {
    return null;
  }
}
