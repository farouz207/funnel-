"use client";

import { useLocale } from "@/components/locale-provider";

import { motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { loadFunnelDraft, useIsClientHydrated } from "@/lib/bloom/funnel-storage";
import type { CommerceMode } from "@/lib/bloom/commerce-mode";
import type { OfferCode } from "@/lib/bloom/offers";

interface CheckoutLauncherProps {
  productCode: OfferCode;
  ctaLabel: string;
  initialFirstName?: string;
  initialEmail?: string;
  variant?: "light" | "dark";
  mode: CommerceMode;
  nextTestRoute: "/offre-charisme" | "/confirmation";
}

interface TestOrderView {
  id: string;
  productCode: OfferCode;
  productId: string;
  productName: string;
  productStatus: string;
  verificationStatus: "created" | "verified" | "unavailable";
  paymentStatus: "not_paid";
  customer: { firstName: string; lastName: string | null; email: string };
  createdAt: string;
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
  mode,
  nextTestRoute,
}: CheckoutLauncherProps) {
  const { t } = useLocale();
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
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testOrder, setTestOrder] = useState<TestOrderView | null>(null);

  const firstName = customFirstName ?? resolvedInitialFirstName;
  const email = customEmail ?? resolvedInitialEmail;
  const showIdentityFields = mode === "live" && (!hasKnownIdentity || editingIdentity);

  const activeCountry =
    COUNTRY_OPTIONS.find((c) => c.code === checkoutDraft.phoneCountryCode) ||
    COUNTRY_OPTIONS[0];

  const isDark = variant === "dark";
  const borderClass = isDark ? "border-[#D8CFC0]/20" : "border-[#D8CFC0]";
  const labelClass = isDark ? "text-[#F3EFE6]/80" : "text-[#1C1A17]/80";
  const inputClass = isDark
    ? "rounded-xl border border-[#D8CFC0]/20 bg-[#1C1A17]/60 px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#F3EFE6]/35 transition-colors focus:border-[#D9805F] focus:outline-none"
    : "rounded-xl border border-[#D8CFC0] bg-[#F3EFE6]/60 px-3.5 py-2.5 text-sm text-[#1C1A17] placeholder:text-[#1C1A17]/35 transition-colors focus:border-[#B84A2E] focus:outline-none";
  const selectBgClass = isDark ? "bg-[#1C1A17]" : "bg-[#FAF7F0]";

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;

    setError(null);

    if (checkoutDraft.lastName.trim().length < 2) {
      setError("Indique ton nom de famille pour accéder au paiement.");
      return;
    }

    const cleanedPhone = checkoutDraft.phoneNumber.replace(/[\s.-]+/g, "");
    if (mode === "live" && !/^[0-9+]{6,18}$/.test(cleanedPhone)) {
      setError("Indique un numéro de téléphone valide (chiffres uniquement, sans indicatif).");
      return;
    }

    setIsLoading(true);

    try {
      if (mode === "test") {
        const response = await fetch("/api/test-orders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            productCode,
            lastName: checkoutDraft.lastName.trim(),
          }),
        });
        const data = (await response.json()) as {
          testOrder?: TestOrderView;
          error?: string;
        };

        if (!response.ok || !data.testOrder) {
          setError(data.error || "Impossible de créer la commande de test.");
          setIsLoading(false);
          return;
        }

        setTestOrder(data.testOrder);
        setIsLoading(false);
        return;
      }

      if (mode !== "live") {
        setError("Les actions commerciales sont désactivées dans cet environnement.");
        setIsLoading(false);
        return;
      }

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

  async function handleVerifyTestOrder() {
    if (!testOrder || isVerifying) return;
    setError(null);
    setIsVerifying(true);

    try {
      const response = await fetch(
        `/api/test-orders/${encodeURIComponent(testOrder.id)}/verify`,
        { method: "POST" },
      );
      const data = (await response.json()) as {
        testOrder?: TestOrderView;
        error?: string;
      };

      if (data.testOrder) setTestOrder(data.testOrder);
      if (!response.ok) {
        setError(data.error || "La vérification de test a échoué.");
        setIsVerifying(false);
        return;
      }

      setIsVerifying(false);
    } catch {
      setError("Connexion interrompue pendant la vérification de test.");
      setIsVerifying(false);
    }
  }

  const testOrderNextHref = testOrder
    ? `${nextTestRoute}?test_order=${encodeURIComponent(testOrder.id)}`
    : null;

  return (
    <div className="space-y-5">
      {mode === "test" && testOrder ? (
        <section
          aria-live="polite"
          className={`space-y-4 rounded-xl border p-4 sm:p-5 ${
            isDark
              ? "border-[#D9805F]/35 bg-[#1C1A17]/45"
              : "border-[#B84A2E]/25 bg-[#F3EFE6]/70"
          }`}
        >
          <div className="space-y-1">
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}`}>
              {t("Commande de test · non payée")}
            </p>
            <h3 className={`font-serif text-xl ${isDark ? "text-[#F3EFE6]" : "text-[#1C1A17]"}`}>
              {testOrder.productName}
            </h3>
          </div>

          <dl className={`grid gap-2 text-xs leading-relaxed ${isDark ? "text-[#F3EFE6]/75" : "text-[#1C1A17]/75"}`}>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-medium">{t("Référence test :")}</dt>
              <dd className="break-all">{testOrder.id}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-medium">{t("Produit Chariow :")}</dt>
              <dd>{testOrder.productId} · {testOrder.productStatus}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-medium">{t("Client de la session :")}</dt>
              <dd>{testOrder.customer.firstName}{testOrder.customer.lastName ? ` ${testOrder.customer.lastName}` : ""} · {testOrder.customer.email}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-medium">{t("État de paiement :")}</dt>
              <dd>{t("non payé — simulation uniquement")}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-medium">{t("Vérification :")}</dt>
              <dd>{testOrder.verificationStatus === "verified" ? "produit confirmé" : testOrder.verificationStatus === "unavailable" ? "produit indisponible" : "à vérifier"}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className={`text-sm ${isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}`}>
              {t(error)}
            </p>
          )}

          <p className={`text-xs leading-relaxed ${isDark ? "text-[#F3EFE6]/60" : "text-[#1C1A17]/60"}`}>
            {t("Aucune transaction, aucun email de livraison et aucun Pulse ne sont déclenchés par cette simulation.")}
          </p>

          {testOrder.verificationStatus === "verified" ? (
            <a
              href={testOrderNextHref || nextTestRoute}
              className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors sm:w-auto ${
                isDark
                  ? "bg-[#D9805F] text-[#1C1A17] hover:bg-[#F3EFE6]"
                  : "bg-[#B84A2E] text-[#F3EFE6] hover:bg-[#1C1A17]"
              }`}
            >
              {t("Continuer le parcours de test →")}
            </a>
          ) : (
            <button
              type="button"
              onClick={handleVerifyTestOrder}
              disabled={isVerifying || testOrder.verificationStatus === "unavailable"}
              className={`inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-full border px-6 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                isDark
                  ? "border-[#D9805F]/50 text-[#F3EFE6] hover:bg-[#F3EFE6]/10"
                  : "border-[#B84A2E]/45 text-[#1C1A17] hover:bg-[#B84A2E]/[0.06]"
              }`}
            >
              {t(isVerifying ? "Vérification en lecture seule…" : "Vérifier la commande de test")}
            </button>
          )}
        </section>
      ) : (
      <form onSubmit={handleCheckout} className="space-y-5">
      {hasKnownIdentity && !showIdentityFields && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-y ${borderClass} py-3 text-xs ${
            isDark ? "text-[#F3EFE6]/70" : "text-[#1C1A17]/70"
          }`}
        >
          <span>
              {mode === "test" ? "Identité de la session de test : " : "Livraison prévue pour "}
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
          {t("Modifier")}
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
                {t("Prénom *")}
              </label>
              <input
                id={`checkout-firstname-${productCode}`}
                type="text"
                required
                maxLength={80}
                value={firstName}
                onChange={(e) => setCustomFirstName(e.target.value)}
                placeholder={t("Ton prénom")}
                className={`w-full ${inputClass}`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`checkout-email-${productCode}`}
                className={`block text-xs font-medium ${labelClass}`}
              >
                {t("Email de réception *")}
              </label>
              <input
                id={`checkout-email-${productCode}`}
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className={`w-full ${inputClass}`}
              />
            </div>
          </>
        )}

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor={`checkout-lastname-${productCode}`}
            className={`block text-xs font-medium ${labelClass}`}
          >
                {mode === "test" ? "Nom de famille du client test *" : "Nom *"}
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
            placeholder={t("Ton nom de famille")}
            className={`w-full ${inputClass}`}
          />
        </div>

        {mode === "live" && <>
        <div className="space-y-1.5">
          <label
            htmlFor={`checkout-country-${productCode}`}
            className={`block text-xs font-medium ${labelClass}`}
          >
            {t("Pays *")}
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
            className={`w-full ${selectBgClass} ${inputClass}`}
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
            {t("Téléphone (sans indicatif) *")}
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
            className={`w-full ${inputClass}`}
          />
          <p
            className={`text-[0.6875rem] ${
              isDark ? "text-[#F3EFE6]/45" : "text-[#1C1A17]/50"
            }`}
          >
            Format local sans l’indicatif (ex. {activeCountry.placeholder}).
          </p>
        </div>
        </>}
      </div>

      {error && (
        <p
          role="alert"
          className={`text-sm ${isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}`}
        >
          {t(error)}
        </p>
      )}

      <motion.button
        type="submit"
        disabled={isLoading || mode === "disabled" || (mode === "test" && !hasKnownIdentity)}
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
          {isLoading
            ? mode === "test"
              ? t("Création de la commande test…")
              : t("Redirection sécurisée vers Chariow…")
            : t(ctaLabel)}
        </span>
        {!isLoading && <span aria-hidden="true">→</span>}
      </motion.button>

      <p
        className={`text-xs leading-relaxed ${
          isDark ? "text-[#F3EFE6]/60" : "text-[#1C1A17]/65"
        }`}
      >
        {t(mode === "test"
          ? "Mode test : les informations client servent uniquement à vérifier le tunnel. Aucun paiement ni aucune livraison ne sont envoyés à Chariow."
          : mode === "live"
            ? "Paiement sécurisé via Chariow (Mobile Money & carte bancaire). L’accès est envoyé après confirmation du paiement."
            : "Les actions commerciales sont désactivées dans cet environnement.")}
      </p>
      </form>
      )}
    </div>
  );
}
