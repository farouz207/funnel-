"use client";

import { useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { useRouter } from "next/navigation";
import { trackUpsellEvent } from "@/components/offers/upsell-analytics";

export function UpsellDecisionButtons({
  parentTestOrderId,
  productName,
  productId,
  sequencePosition,
  copyVersion,
  ctaLabel,
}: { parentTestOrderId: string; productName: string; productId: string; sequencePosition: number; copyVersion: string; ctaLabel?: string }) {
  const router = useRouter();
  const { t } = useLocale();
  const [busy, setBusy] = useState<"accepted" | "declined" | null>(null);
  const [error, setError] = useState("");

  async function decide(action: "accepted" | "declined") {
    if (busy) return;
    trackUpsellEvent({
      action: action === "accepted" ? "accept_click" : "decline_click",
      parentOrderId: parentTestOrderId,
      isTest: true,
      productId,
      sequencePosition,
      copyVersion,
    });
    setBusy(action);
    setError("");
    try {
      const response = await fetch("/api/test-upsells", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ parentTestOrderId, action }),
      });
      const result = await response.json().catch(() => ({})) as {
        decisionStatus?: "accepted" | "declined";
        testOrderId?: string | null;
        error?: string;
      };
      if (!response.ok || !result.decisionStatus) throw new Error(result.error || "Cette étape n’a pas pu être enregistrée.");

      const params = new URLSearchParams({ test_order: result.decisionStatus === "accepted" && result.testOrderId ? result.testOrderId : parentTestOrderId });
      if (result.decisionStatus === "declined") params.set("upsell", "declined");
      router.push(`/confirmation?${params.toString()}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le service est momentanément indisponible.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => decide("accepted")} disabled={busy !== null} className="bloom-purchase-button inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:cursor-wait disabled:opacity-60 sm:w-auto">
        {t(busy === "accepted" ? "Enregistrement…" : ctaLabel ?? `Je choisis ${productName}`)} <span aria-hidden="true">→</span>
      </button>
      <div>
        <button type="button" onClick={() => decide("declined")} disabled={busy !== null} className="min-h-[44px] text-sm text-[#1C1A17]/60 underline decoration-[#D8CFC0] underline-offset-4 transition-colors hover:text-[#B84A2E] disabled:opacity-60">
          {t(busy === "declined" ? "Enregistrement…" : "Non merci, continuer sans cet achat")}
        </button>
      </div>
      <p className="max-w-xl text-xs leading-relaxed text-[#1C1A17]/55">En mode test, l’acceptation enregistre une seconde commande marquée non payée. Aucun accès produit, paiement ou email de livraison ne sera déclenché.</p>
      {error ? <p role="alert" className="max-w-xl text-sm leading-relaxed text-[#8F3523]">{t(error)}</p> : null}
    </div>
  );
}
