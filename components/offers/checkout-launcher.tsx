"use client";

import { motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { loadFunnelDraft, useIsClientHydrated } from "@/lib/bloom/funnel-storage";
import type { OfferCode } from "@/lib/bloom/offers";

interface CheckoutLauncherProps {
  productCode: OfferCode;
  ctaLabel: string;
  initialFirstName?: string;
  initialEmail?: string;
  variant?: "light" | "dark";
}

interface CheckoutDraft {
  lastName: string;
  phoneCountryCode: string;
  phoneNumber: string;
}

const INITIAL_CHECKOUT_DRAFT: CheckoutDraft = {
  lastName: "",
  phoneCountryCode: "BJ",
  phoneNumber: "",
};

const CHECKOUT_DRAFT_KEY = "bloom_checkout_draft_v1";
const CHECKOUT_EVENT = "bloom-checkout-draft-change";

let cachedCheckoutRaw: string | null = null;
let cachedCheckoutParsed: CheckoutDraft = INITIAL_CHECKOUT_DRAFT;

function loadCheckoutDraft(): CheckoutDraft {
  if (typeof window === "undefined") return INITIAL_CHECKOUT_DRAFT;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (raw === cachedCheckoutRaw) return cachedCheckoutParsed;
    cachedCheckoutRaw = raw;
    if (!raw) {
      cachedCheckoutParsed = INITIAL_CHECKOUT_DRAFT;
      return cachedCheckoutParsed;
    }
    const parsed = JSON.parse(raw) as Partial<CheckoutDraft>;
    cachedCheckoutParsed = { ...INITIAL_CHECKOUT_DRAFT, ...parsed };
    return cachedCheckoutParsed;
  } catch {
    return INITIAL_CHECKOUT_DRAFT;
  }
}

function saveCheckoutDraft(next: CheckoutDraft): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedCheckoutRaw = serialized;
    cachedCheckoutParsed = next;
    window.sessionStorage.setItem(CHECKOUT_DRAFT_KEY, serialized);
    window.dispatchEvent(new Event(CHECKOUT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeCheckoutDraft(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHECKOUT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHECKOUT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

const COUNTRY_OPTIONS = [
  { code: "BJ", label: "Bénin (+229)", placeholder: "01 97 00 00 00" },
  { code: "CI", label: "Côte d’Ivoire (+225)", placeholder: "01 02 03 04 05" },
  { code: "SN", label: "Sénégal (+221)", placeholder: "77 000 00 00" },
  { code: "TG", label: "Togo (+228)", placeholder: "90 00 00 00" },
  { code: "ML", label: "Mali (+223)", placeholder: "70 00 00 00" },
  { code: "BF", label: "Burkina Faso (+226)", placeholder: "70 00 00 00" },
  { code: "NE", label: "Niger (+227)", placeholder: "90 00 00 00" },
  { code: "GN", label: "Guinée (+224)", placeholder: "620 00 00 00" },
  { code: "CM", label: "Cameroun (+237)", placeholder: "6 70 00 00 00" },
  { code: "GA", label: "Gabon (+241)", placeholder: "07 00 00 00" },
  { code: "CG", label: "Congo (+242)", placeholder: "06 000 00 00" },
  { code: "CD", label: "RD Congo (+243)", placeholder: "81 000 00 00" },
  { code: "FR", label: "France (+33)", placeholder: "06 12 34 56 78" },
  { code: "BE", label: "Belgique (+32)", placeholder: "0470 00 00 00" },
  { code: "CH", label: "Suisse (+41)", placeholder: "079 000 00 00" },
  { code: "CA", label: "Canada (+1)", placeholder: "514 000 0000" },
  { code: "MA", label: "Maroc (+212)", placeholder: "06 00 00 00 00" },
  { code: "TN", label: "Tunisie (+216)", placeholder: "20 000 000" },
] as const;

export function CheckoutLauncher({
  productCode,
  ctaLabel,
  initialFirstName = "",
  initialEmail = "",
  variant = "light",
}: CheckoutLauncherProps) {
  const hydrated = useIsClientHydrated();
  const checkoutDraft = useSyncExternalStore(
    subscribeCheckoutDraft,
    loadCheckoutDraft,
    () => INITIAL_CHECKOUT_DRAFT,
  );

  const funnelFallback = hydrated ? loadFunnelDraft() : null;
  const resolvedInitialFirstName =
    initialFirstName || funnelFallback?.firstName || "";
  const resolvedInitialEmail = initialEmail || funnelFallback?.email || "";
  const hasKnownIdentity = Boolean(
    resolvedInitialFirstName && resolvedInitialEmail,
  );

  const [customFirstName, setCustomFirstName] = useState<string | null>(null);
  const [customEmail, setCustomEmail] = useState<string | null>(null);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const firstName = customFirstName ?? resolvedInitialFirstName;
  const email = customEmail ?? resolvedInitialEmail;
  const showIdentityFields = !hasKnownIdentity || editingIdentity;

  const activeCountry =
    COUNTRY_OPTIONS.find((c) => c.code === checkoutDraft.phoneCountryCode) ||
    COUNTRY_OPTIONS[0];

  const isDark = variant === "dark";
  const borderClass = isDark ? "border-[#D8CFC0]/25" : "border-[#D8CFC0]";
  const labelClass = isDark ? "text-[#F3EFE6]/85" : "text-[#1C1A17]";
  const inputClass = isDark
    ? "border-[#D8CFC0]/25 text-[#F3EFE6] placeholder:text-[#F3EFE6]/35 focus:border-[#D9805F]"
    : "border-[#D8CFC0] text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]";
  const selectBgClass = isDark ? "bg-[#1C1A17]" : "bg-[#F3EFE6]";

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;

    setError(null);

    if (checkoutDraft.lastName.trim().length < 2) {
      setError("Indique ton nom de famille pour accéder au paiement.");
      return;
    }

    const cleanedPhone = checkoutDraft.phoneNumber.replace(/[\s.-]+/g, "");
    if (!/^[0-9+]{6,18}$/.test(cleanedPhone)) {
      setError(
        "Indique un numéro de téléphone valide (chiffres uniquement, sans indicatif).",
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/chariow/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productCode,
          firstName: firstName.trim() || undefined,
          lastName: checkoutDraft.lastName.trim(),
          phoneNumber: cleanedPhone,
          phoneCountryCode: checkoutDraft.phoneCountryCode,
          email: email.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.checkoutUrl) {
        setError(
          data.error ||
            "Impossible de lancer le paiement pour le moment. Réessaie dans un instant.",
        );
        setIsLoading(false);
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setError("Erreur réseau lors de la connexion au paiement.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleCheckout} className="space-y-5">
      {hasKnownIdentity && !showIdentityFields && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-y ${borderClass} py-3 text-xs ${
            isDark ? "text-[#F3EFE6]/70" : "text-[#1C1A17]/70"
          }`}
        >
          <span>
            Livraison prévue pour{" "}
            <strong className={isDark ? "text-[#F3EFE6]" : "text-[#1C1A17]"}>
              {firstName}
            </strong>{" "}
            ({email})
          </span>
        <button
          type="button"
          onClick={() => setEditingIdentity(true)}
          className="cursor-pointer rounded-full px-2.5 py-1 underline underline-offset-4 hover:text-[#B84A2E]"
        >
          Modifier
        </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {showIdentityFields && (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor={`checkout-firstname-${productCode}`}
                className={`block text-xs font-medium ${labelClass}`}
              >
                Prénom *
              </label>
              <input
                id={`checkout-firstname-${productCode}`}
                type="text"
                required
                maxLength={80}
                value={firstName}
                onChange={(e) => setCustomFirstName(e.target.value)}
                placeholder="Ton prénom"
                className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`checkout-email-${productCode}`}
                className={`block text-xs font-medium ${labelClass}`}
              >
                Email de réception *
              </label>
              <input
                id={`checkout-email-${productCode}`}
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
              />
            </div>
          </>
        )}

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor={`checkout-lastname-${productCode}`}
            className={`block text-xs font-medium ${labelClass}`}
          >
            Nom *
          </label>
          <input
            id={`checkout-lastname-${productCode}`}
            type="text"
            required
            maxLength={80}
            value={checkoutDraft.lastName}
            onChange={(e) =>
              saveCheckoutDraft({
                ...checkoutDraft,
                lastName: e.target.value,
              })
            }
            placeholder="Ton nom de famille"
            className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`checkout-country-${productCode}`}
            className={`block text-xs font-medium ${labelClass}`}
          >
            Pays *
          </label>
          <select
            id={`checkout-country-${productCode}`}
            value={checkoutDraft.phoneCountryCode}
            onChange={(e) =>
              saveCheckoutDraft({
                ...checkoutDraft,
                phoneCountryCode: e.target.value,
              })
            }
            className={`w-full border-b py-2.5 text-sm focus:outline-none ${selectBgClass} ${inputClass}`}
          >
            {COUNTRY_OPTIONS.map((country) => (
              <option key={country.code} value={country.code}>
                {country.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`checkout-phone-${productCode}`}
            className={`block text-xs font-medium ${labelClass}`}
          >
            Téléphone (sans indicatif) *
          </label>
          <input
            id={`checkout-phone-${productCode}`}
            type="tel"
            inputMode="numeric"
            required
            maxLength={25}
            value={checkoutDraft.phoneNumber}
            onChange={(e) =>
              saveCheckoutDraft({
                ...checkoutDraft,
                phoneNumber: e.target.value,
              })
            }
            placeholder={activeCountry.placeholder}
            className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
          />
          <p
            className={`text-[0.6875rem] ${
              isDark ? "text-[#F3EFE6]/45" : "text-[#1C1A17]/50"
            }`}
          >
            Format local sans l’indicatif (ex. {activeCountry.placeholder}).
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className={`text-sm ${isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}`}
        >
          {error}
        </p>
      )}

      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={isLoading ? undefined : { y: -1 }}
        whileTap={isLoading ? undefined : { scale: 0.985 }}
        transition={{ duration: 0.18 }}
        className={`inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-3 rounded-full px-8 py-4 text-sm font-medium tracking-wide transition-colors disabled:cursor-wait disabled:opacity-75 ${
          isDark
            ? "bg-[#D9805F] text-[#1C1A17] hover:bg-[#F3EFE6]"
            : "bg-[#B84A2E] text-[#F3EFE6] hover:bg-[#1C1A17]"
        }`}
      >
        <span>
          {isLoading ? "Redirection sécurisée vers Chariow…" : ctaLabel}
        </span>
        {!isLoading && <span aria-hidden="true">→</span>}
      </motion.button>

      <p
        className={`text-xs leading-relaxed ${
          isDark ? "text-[#F3EFE6]/60" : "text-[#1C1A17]/65"
        }`}
      >
        Paiement sécurisé via Chariow (Mobile Money & carte bancaire). Accès
        envoyé immédiatement par email après validation.
      </p>
    </form>
  );
}
