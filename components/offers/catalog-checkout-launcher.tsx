"use client";

import { LocalText, useLocale } from "@/components/locale-provider";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trackUpsellEvent } from "@/components/offers/upsell-analytics";

interface CatalogCheckoutLauncherProps {
  orderType: "primary" | "upsell";
  parentOrderId?: string;
  allowDecline?: boolean;
  analytics?: { productId: string; sequencePosition: number; copyVersion: string };
  ctaLabel?: string;
}

const COUNTRIES = [
  ["BJ", "Bénin (+229)"], ["CI", "Côte d’Ivoire (+225)"], ["SN", "Sénégal (+221)"],
  ["TG", "Togo (+228)"], ["ML", "Mali (+223)"], ["BF", "Burkina Faso (+226)"],
  ["FR", "France (+33)"], ["BE", "Belgique (+32)"], ["CA", "Canada (+1)"],
] as const;

export function CatalogCheckoutLauncher({ orderType, parentOrderId, allowDecline = true, analytics, ctaLabel }: CatalogCheckoutLauncherProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("BJ");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function startCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (orderType === "upsell" && parentOrderId && analytics) {
      trackUpsellEvent({ action: "accept_click", parentOrderId, isTest: false, ...analytics });
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chariow/catalog-checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderType, parentOrderId, lastName, phoneNumber, phoneCountryCode }),
      });
      const result = await response.json().catch(() => ({})) as { checkoutUrl?: string; error?: string; offerSkipped?: boolean; message?: string };
      if (result.offerSkipped) {
        setNotice(result.message || "Cette ressource n’est pas disponible pour ton compte. La séquence a été actualisée.");
        router.refresh();
        setBusy(false);
        return;
      }
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error || "Impossible de préparer le checkout Chariow.");
      window.location.assign(result.checkoutUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le checkout est momentanément indisponible.");
      setBusy(false);
    }
  }

  async function declineOffer() {
    if (!parentOrderId || busy) return;
    if (analytics) trackUpsellEvent({ action: "decline_click", parentOrderId, isTest: false, ...analytics });
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chariow/upsell-decision", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ parentOrderId, action: "declined" }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Impossible d’enregistrer ce choix.");
      router.push(`/confirmation?order_id=${encodeURIComponent(parentOrderId)}&upsell=declined`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le service est momentanément indisponible.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={startCheckout} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-[#1C1A17]/75">
            <LocalText>{"Nom"}</LocalText>
            <input value={lastName} onChange={(event) => setLastName(event.target.value)} required minLength={2} maxLength={80} autoComplete="family-name" className="min-h-[46px] w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3.5 text-sm text-[#1C1A17] outline-none focus:border-[#B84A2E]" />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-[#1C1A17]/75">
            {t("Pays du téléphone")}
            <select value={phoneCountryCode} onChange={(event) => setPhoneCountryCode(event.target.value)} className="min-h-[46px] w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3.5 text-sm text-[#1C1A17] outline-none focus:border-[#B84A2E]">
              {COUNTRIES.map(([code, label]) => <option value={code} key={code}>{label}</option>)}
            </select>
          </label>
        </div>
        <label className="block space-y-1.5 text-xs font-medium text-[#1C1A17]/75">
          {t("Téléphone")}
          <input value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required type="tel" inputMode="tel" maxLength={25} autoComplete="tel-national" className="min-h-[46px] w-full rounded-xl border border-[#D8CFC0] bg-[#FAF7F0] px-3.5 text-sm text-[#1C1A17] outline-none focus:border-[#B84A2E]" />
        </label>
        <button type="submit" disabled={busy} className="bloom-purchase-button inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:cursor-wait disabled:opacity-60">
          {t(busy ? "Ouverture du paiement Chariow…" : ctaLabel ?? (orderType === "upsell" ? "Payer cette ressource avec Chariow" : "Payer avec Chariow"))} <span aria-hidden="true">→</span>
        </button>
      </form>
      {orderType === "upsell" && allowDecline && <button type="button" onClick={declineOffer} disabled={busy} className="min-h-[44px] text-sm text-[#1C1A17]/60 underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E] disabled:opacity-60"><LocalText>{"Non merci, continuer sans cet achat"}</LocalText></button>}
      <p className="text-xs leading-relaxed text-[#1C1A17]/55">{t(orderType === "upsell"
        ? "Cette offre correspond à une commande distincte. Après confirmation par Chariow, tu reviendras à l’étape de confirmation pour découvrir la suite du tunnel."
        : "Le paiement est traité sur la page sécurisée de Chariow. Après sa confirmation, tu reviendras ici pour la suite personnalisée du tunnel.")}</p>
      {error && <p role="alert" className="text-sm leading-relaxed text-[#8F3523]">{error}</p>}
      {notice && <p role="status" className="text-sm leading-relaxed text-[#1C1A17]/70">{notice}</p>}
    </div>
  );
}
