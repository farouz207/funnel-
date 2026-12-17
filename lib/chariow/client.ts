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
  lastName: string;
  phoneNumber: string;
  phoneCountryCode: string;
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

    const checkoutUrl = data?.payment?.checkout_url || data?.checkout_url;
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
        saleId:
          data?.purchase?.id || data?.sale?.id || data?.sale_id || null,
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
    };
  } catch {
    return null;
  }
}
