"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { useRouter } from "next/navigation";

export function ModuleViewTracker({ moduleId }: { moduleId: string }) {
  useEffect(() => {
    void fetch("/api/personalization/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ eventType: "educational_module_viewed", moduleId }),
      keepalive: true,
    }).catch(() => {});
  }, [moduleId]);
  return null;
}

export function PersonalizedTestOrderButton({ productId, testOrdersEnabled }: { productId: string; testOrdersEnabled: boolean }) {
  return <CatalogTestOrderButton productId={productId} testOrdersEnabled={testOrdersEnabled} label="Vérifier le produit en mode test" />;
}

export function CatalogTestOrderButton({ productId, testOrdersEnabled, label }: { productId: string; testOrdersEnabled: boolean; label: string }) {
  const router = useRouter();
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function startTestOrder() {
    if (!testOrdersEnabled || busy) return;
    setBusy(true);
    setError("");
    try {
      await fetch("/api/personalization/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventType: "recommendation_clicked", productId }),
      });
      const createResponse = await fetch("/api/test-orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const created = await createResponse.json().catch(() => ({})) as { testOrder?: { id?: string }; error?: string };
      if (!createResponse.ok || !created.testOrder?.id) {
        throw new Error(created.error || "Impossible de créer la commande de test.");
      }
      const verifyResponse = await fetch(`/api/test-orders/${encodeURIComponent(created.testOrder.id)}/verify`, { method: "POST" });
      const verified = await verifyResponse.json().catch(() => ({})) as { testOrder?: { verificationStatus?: string; paymentStatus?: string }; error?: string };
      if (!verifyResponse.ok || verified.testOrder?.verificationStatus !== "verified" || verified.testOrder.paymentStatus !== "not_paid") {
        throw new Error(verified.error || "La vérification du produit n’a pas abouti.");
      }
      router.push(`/confirmation?test_order=${encodeURIComponent(created.testOrder.id)}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Le service de test est momentanément indisponible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={startTestOrder} disabled={!testOrdersEnabled || busy} className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
        {t(busy ? "Vérification en cours…" : testOrdersEnabled ? label : "Mode test désactivé")}
        {!busy && testOrdersEnabled && <span aria-hidden="true">→</span>}
      </button>
      <p className="max-w-xl text-xs leading-relaxed text-[#1C1A17]/60">La vérification crée une commande de test non payée. Aucun paiement, email de livraison ni accès produit n’est déclenché.</p>
      {error && <p role="alert" className="max-w-xl text-sm leading-relaxed text-[#8F3523]">{error}</p>}
    </div>
  );
}

