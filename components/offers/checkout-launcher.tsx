"use client";

import { useState } from "react";
import type { OfferCode } from "@/lib/bloom/offers";

interface CheckoutLauncherProps {
  productCode: OfferCode;
  ctaLabel: string;
  initialFirstName?: string;
  initialEmail?: string;
  variant?: "light" | "dark";
}

export function CheckoutLauncher({
  productCode,
  ctaLabel,
  initialFirstName = "",
  initialEmail = "",
  variant = "light",
}: CheckoutLauncherProps) {
  const hasKnownIdentity = Boolean(initialFirstName && initialEmail);

  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [showIdentityFields, setShowIdentityFields] = useState(
    !hasKnownIdentity,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDark = variant === "dark";
  const borderClass = isDark ? "border-[#D8CFC0]/25" : "border-[#D8CFC0]";
  const labelClass = isDark ? "text-[#F3EFE6]/85" : "text-[#1C1A17]";
  const inputClass = isDark
    ? "border-[#D8CFC0]/25 text-[#F3EFE6] placeholder:text-[#F3EFE6]/35 focus:border-[#D9805F]"
    : "border-[#D8CFC0] text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E]";

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chariow/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productCode,
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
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
      {hasKnownIdentity && !showIdentityFields ? (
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
            onClick={() => setShowIdentityFields(true)}
            className="cursor-pointer underline underline-offset-4 hover:text-[#B84A2E]"
          >
            Modifier
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ton prénom"
              className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`checkout-lastname-${productCode}`}
              className={`block text-xs font-medium ${labelClass}`}
            >
              Nom{" "}
              <span className="font-normal opacity-60">(recommandé)</span>
            </label>
            <input
              id={`checkout-lastname-${productCode}`}
              type="text"
              maxLength={80}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Ton nom"
              className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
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
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.com"
              className={`w-full border-b bg-transparent py-2.5 text-sm focus:outline-none ${inputClass}`}
            />
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className={`text-sm ${isDark ? "text-[#D9805F]" : "text-[#B84A2E]"}`}
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className={`inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-3 px-8 py-4 text-sm font-medium tracking-wide transition-colors disabled:cursor-wait disabled:opacity-75 ${
          isDark
            ? "bg-[#D9805F] text-[#1C1A17] hover:bg-[#F3EFE6]"
            : "bg-[#B84A2E] text-[#F3EFE6] hover:bg-[#1C1A17]"
        }`}
      >
        <span>
          {isLoading ? "Redirection sécurisée vers Chariow…" : ctaLabel}
        </span>
        {!isLoading && <span aria-hidden="true">→</span>}
      </button>

      <p
        className={`text-xs leading-relaxed ${
          isDark ? "text-[#F3EFE6]/55" : "text-[#1C1A17]/60"
        }`}
      >
        Paiement sécurisé géré par Chariow (Mobile Money & carte bancaire). Tu
        seras automatiquement redirigé vers la suite de ton parcours après
        validation.
      </p>
    </form>
  );
}
