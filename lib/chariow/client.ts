import "server-only";

const CHARIOW_API_BASE = "https://api.chariow.com/v1";

export interface ChariowProductSummary {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  type: string | null;
  status: string | null;
  pricingType: string | null;
  hasVariantPricing: boolean | null;
  category: { value: string; label: string } | null;
  productUrl: string | null;
  thumbnailUrl: string | null;
  coverUrl: string | null;
  priceFormatted: string | null;
  priceValue: number | null;
  currency: string | null;
}

interface ChariowRawProduct {
  id?: string;
  name?: string;
  slug?: string | null;
  url?: string | null;
  public_url?: string | null;
  product_url?: string | null;
  description?: string | null;
  type?: string | null;
  status?: string | null;
  category?: { value?: string; label?: string } | null;
  pictures?: { thumbnail?: string | null; cover?: string | null };
  pricing?: {
    type?: string | null;
    effective?: { value?: number; formatted?: string; currency?: string };
    current_price?: { value?: number; formatted?: string; currency?: string };
    price?: { value?: number; formatted?: string; currency?: string };
  };
  has_variant_pricing?: boolean;
}

function mapChariowProduct(
  product: ChariowRawProduct,
): ChariowProductSummary | null {
  if (!product.id) return null;

  const pricingTier =
    product.pricing?.current_price ??
    product.pricing?.effective ??
    product.pricing?.price;

  return {
    id: product.id,
    name: product.name || "",
    slug: product.slug ?? null,
    description: product.description ?? null,
    type: product.type ?? null,
    status: product.status ?? null,
    pricingType: product.pricing?.type ?? null,
    hasVariantPricing: typeof product.has_variant_pricing === "boolean" ? product.has_variant_pricing : null,
    category:
      product.category?.value && product.category.label
        ? { value: product.category.value, label: product.category.label }
        : null,
    productUrl: product.public_url ?? product.product_url ?? product.url ?? null,
    thumbnailUrl: product.pictures?.thumbnail ?? null,
    coverUrl: product.pictures?.cover ?? null,
    priceFormatted: pricingTier?.formatted ?? null,
    priceValue:
      typeof pricingTier?.value === "number" ? pricingTier.value : null,
    currency: pricingTier?.currency ?? null,
  };
}

/** A displayed or purchasable catalogue price must be a verified, fixed one-time amount. */
export function hasVerifiedOneTimePrice(product: ChariowProductSummary | null): product is ChariowProductSummary & {
  pricingType: "one_time";
  hasVariantPricing: false;
  priceValue: number;
  currency: string;
} {
  return Boolean(
    product
    && product.pricingType === "one_time"
    && product.hasVariantPricing === false
    && typeof product.priceValue === "number"
    && Number.isFinite(product.priceValue)
    && product.priceValue >= 0
    && product.currency,
  );
}

export interface ChariowCheckoutResult {
  checkoutUrl: string | null;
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
  customMetadata: Record<string, string>;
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
        next: { revalidate: 60 },
      },
    );

    if (!res.ok) return null;

    const raw = (await res.json()) as unknown;
    const product = unwrapData<ChariowRawProduct>(raw);
    return product ? mapChariowProduct(product) : null;
  } catch {
    return null;
  }
}

export async function listChariowProducts(): Promise<
  ChariowProductSummary[] | null
> {
  const apiKey = getChariowApiKey();
  if (!apiKey) return null;

  const products: ChariowProductSummary[] = [];
  let cursor: string | null = null;
  let pageCount = 0;

  try {
    do {
      const url = new URL(`${CHARIOW_API_BASE}/products`);
      url.searchParams.set("per_page", "100");
      if (cursor) url.searchParams.set("cursor", cursor);

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        next: { revalidate: 60 },
      });

      if (!res.ok) return null;

      const raw = (await res.json()) as {
        data?: ChariowRawProduct[];
        pagination?: { has_more_pages?: boolean; next_cursor?: string | null };
      };

      if (!Array.isArray(raw.data)) return null;
      products.push(
        ...raw.data
          .map(mapChariowProduct)
          .filter((product): product is ChariowProductSummary => product !== null),
      );

      cursor = raw.pagination?.has_more_pages
        ? (raw.pagination.next_cursor ?? null)
        : null;
      pageCount += 1;
      if (pageCount > 100) return null;
    } while (cursor);

    return products;
  } catch {
    return null;
  }
}

export async function createChariowCheckout(params: {
  productId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  phoneCountryCode: string;
  redirectUrl: string;
  customMetadata?: Record<string, string>;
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
    const body = {
      product_id: params.productId,
      email: params.email,
      first_name: params.firstName.trim(),
      last_name: params.lastName.trim(),
      phone: {
        number: params.phoneNumber.trim(),
        country_code: params.phoneCountryCode.trim().toUpperCase(),
      },
      redirect_url: params.redirectUrl,
      ...(params.customMetadata ? { custom_metadata: params.customMetadata } : {}),
    };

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

    const raw = (await res.json().catch(() => null)) as {
      message?: string;
      errors?: Record<string, string[]>;
    } | null;

    if (!res.ok) {
      console.error("[bloom][chariow-checkout] Upstream error", {
        status: res.status,
        message: raw?.message ?? null,
      });

      if (res.status === 400 || res.status === 422) {
        const msg = (raw?.message || "").toLowerCase();
        if (msg.includes("phone")) {
          const hint =
            params.phoneCountryCode.toUpperCase() === "BJ"
              ? " Au Bénin, utilise le format à 10 chiffres (ex. 0197000000) sans +229."
              : " Saisis le numéro local sans l’indicatif du pays.";
          return {
            ok: false,
            status: 400,
            message: `Numéro de téléphone invalide pour le pays choisi.${hint}`,
          };
        }
        return {
          ok: false,
          status: 400,
          message:
            raw?.message ||
            "Vérifie tes coordonnées (nom, prénom, email et téléphone) avant de continuer.",
        };
      }

      return {
        ok: false,
        status: 502,
        message: `Impossible d’initialiser le paiement Chariow (code ${res.status}).`,
      };
    }

    const data = unwrapData<{
      checkout_url?: string;
      step?: string;
      payment?: { checkout_url?: string };
      purchase?: { id?: string };
      sale?: { id?: string };
      sale_id?: string;
    }>(raw);

    const checkoutUrl = data?.payment?.checkout_url || data?.checkout_url || null;
    const step = data?.step || "payment";
    const saleId = data?.purchase?.id || data?.sale?.id || data?.sale_id || null;
    if (!checkoutUrl && step === "payment") {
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
        step,
        saleId,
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
      amount?: number | { value?: number; currency?: string };
      currency?: string;
      customer?: { email?: string; first_name?: string };
      product?: { id?: string };
      custom_metadata?: Record<string, unknown> | null;
    }>(raw);

    if (!sale?.id) return null;

    const amountValue =
      typeof sale.amount === "number"
        ? sale.amount
        : typeof sale.amount?.value === "number"
          ? sale.amount.value
          : 0;
    const currencyValue =
      typeof sale.amount === "object" && sale.amount?.currency
        ? sale.amount.currency
        : sale.currency || "XOF";

    return {
      id: sale.id,
      status: sale.status || "pending",
      amount: amountValue,
      currency: currencyValue,
      customerEmail: sale.customer?.email ?? null,
      customerFirstName: sale.customer?.first_name ?? null,
      productId: sale.product?.id ?? null,
      customMetadata: Object.fromEntries(
        Object.entries(sale.custom_metadata ?? {}).flatMap(([key, value]) =>
          typeof value === "string" ? [[key, value]] : [],
        ),
      ),
    };
  } catch {
    return null;
  }
}
