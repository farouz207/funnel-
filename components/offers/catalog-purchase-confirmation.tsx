import Link from "next/link";
import { LocaleAlternative } from "@/components/locale-alternative";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { Reveal } from "@/components/ui/reveal";

export interface CatalogReceiptItem {
  orderId: string;
  productId: string;
  productName: string;
  transactionId: string;
  amountLabel: string;
  kindLabel: string;
  statusLabel: string;
}

interface CatalogPurchaseConfirmationProps {
  firstName?: string | null;
  headline: string;
  message: string;
  nextStepText: string;
  items: readonly CatalogReceiptItem[];
  purchaseBenefits?: readonly string[];
  nextOfferPreview?: { buttonLabel: string; rationale: string; href: string } | null;
  showReceipt?: boolean;
  testMode?: boolean;
  declined?: boolean;
  nextStepHref?: string | null;
}

export function CatalogPurchaseConfirmation({
  firstName,
  headline,
  message,
  nextStepText,
  items,
  purchaseBenefits = [],
  nextOfferPreview = null,
  showReceipt = true,
  testMode = false,
  declined = false,
  nextStepHref,
}: CatalogPurchaseConfirmationProps) {
  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[820px] px-5 py-6 sm:px-10 sm:py-12">
        <BloomHeader stage="confirmation" theme="light" />
        <LocaleAlternative english={
          <main className="space-y-6 py-8 pb-24">
            <h1 className="font-serif text-4xl">{declined ? "Your choice has been saved" : testMode ? "Test order confirmed" : `${firstName ? firstName + ", " : ""}your purchase is confirmed`}</h1>
            <p className="text-sm leading-relaxed">{testMode ? "This was a simulation. No payment, delivery email or product access was triggered." : declined ? "Your receipt includes only your confirmed purchases." : "Check your email for your access details from Chariow."}</p>
            {showReceipt && <section className="space-y-3"><h2 className="font-serif text-2xl">Your receipt</h2>
              {items.map((item) => <div key={item.orderId} className="rounded-2xl border border-[#D8CFC0] p-4"><p className="font-medium">{item.productName}</p><p className="break-all text-xs">Reference · {item.transactionId}</p><p className="text-sm">{item.amountLabel}</p></div>)}
            </section>}
            {!declined && (nextOfferPreview?.href || nextStepHref) && <FloatingAction href={nextOfferPreview?.href || nextStepHref!} label="Explore the next step" />}
          </main>
        }>
        <main className="space-y-9 py-8 sm:py-12">
          <Reveal>
            <header className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]">
                {declined ? "Récapitulatif final" : testMode ? "Confirmation simulée · mode test" : "Achat confirmé par Chariow"}
              </p>
              <h1 className="max-w-3xl font-serif text-[2.2rem] leading-[1.1] sm:text-[3.25rem]">
                {declined ? "Ton parcours s’arrête ici, avec les achats confirmés jusqu’à présent." : `${firstName ? `${firstName}, ` : ""}${headline}`}
              </h1>
              <p className="max-w-3xl text-base leading-[1.8] text-[#1C1A17]/75">
                {declined ? "Tu as refusé la dernière proposition. Aucun achat n’a été ajouté pour cette offre; ce récapitulatif ne contient que les commandes déjà confirmées." : message}
              </p>
              {testMode && <p className="text-sm font-medium text-[#B84A2E]">Simulation vérifiée : aucun paiement, email de livraison ni accès produit n’a été déclenché.</p>}
            </header>
          </Reveal>

          {!declined && purchaseBenefits.length > 0 && (
            <Reveal delay={0.06}>
              <section className="space-y-4 border-y border-[#D8CFC0] py-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]">Ce que cette décision peut t’apporter</p>
                  <p className="max-w-3xl text-sm leading-[1.8] text-[#1C1A17]/72">{nextStepText}</p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-3">
                  {purchaseBenefits.map((benefit, index) => <li key={benefit} className="flex gap-3 bg-[#FAF7F0] p-4 text-sm leading-[1.65] text-[#1C1A17]/78"><span className="font-serif text-lg text-[#B84A2E]">0{index + 1}</span><span>{benefit}</span></li>)}
                </ul>
              </section>
            </Reveal>
          )}

          {showReceipt && <Reveal delay={0.1}>
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]">Récapitulatif vérifié</p>
                  <h2 className="mt-1 font-serif text-2xl">{items.length === 1 ? "Un achat confirmé" : `${items.length} achats confirmés`}</h2>
                </div>
                {testMode && <span className="rounded-full border border-[#B84A2E]/30 px-3 py-1 text-xs text-[#B84A2E]">Aucun montant payé</span>}
              </div>
              {items.length ? (
                <ol className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0]">
                  {items.map((item, index) => (
                    <li key={item.orderId} className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-[0.14em] text-[#B84A2E]">{String(index + 1).padStart(2, "0")} · {item.kindLabel}</p>
                        <p className="mt-1 truncate font-serif text-lg">{item.productName}</p>
                        <p className="break-all text-xs text-[#1C1A17]/55">Référence : {item.transactionId}</p>
                      </div>
                      <div className="space-y-1 sm:text-right">
                        <p className="text-sm font-medium">{item.statusLabel}</p>
                        <p className="text-xs text-[#1C1A17]/55">{item.amountLabel}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : <p className="border-y border-[#D8CFC0] py-5 text-sm text-[#1C1A17]/70">Aucune commande ne peut être confirmée dans cette session.</p>}
            </section>
          </Reveal>}

          {!declined && nextOfferPreview && <Reveal delay={0.1}>
            <section id="next-offer" className="space-y-4 border-l-2 border-[#B84A2E] bg-[#FAF7F0] px-5 py-6 sm:px-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]">Pour explorer un autre angle</p>
              <h2 className="max-w-3xl font-serif text-2xl leading-tight sm:text-3xl">{nextOfferPreview.rationale}</h2>
              <Link href={nextOfferPreview.href} className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#1C1A17] px-5 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]">{nextOfferPreview.buttonLabel} →</Link>
            </section>
          </Reveal>}

          {!nextOfferPreview && <Reveal delay={0.14}>
            <section className="grid gap-4 border-t border-[#D8CFC0] pt-6 sm:grid-cols-[1fr_auto] sm:items-center">
              <p className="max-w-2xl text-sm leading-[1.75] text-[#1C1A17]/68">{declined
                ? "Tes achats confirmés restent listés ci-dessus."
                : nextStepHref
                  ? "Après cette confirmation, tu peux découvrir la prochaine étape proposée pour ton parcours. Chaque nouvel achat reste facultatif et indépendant."
                  : "Cette séquence est terminée. Tes achats confirmés sont listés ci-dessus."}</p>
              {nextStepHref && !nextOfferPreview
                ? <Link href={nextStepHref} className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]">Découvrir l’étape suivante →</Link>
                : null}
            </section>
          </Reveal>}
          {!declined && nextOfferPreview && <FloatingAction targetId="next-offer" href={nextOfferPreview.href} label={nextOfferPreview.buttonLabel} />}
          {!declined && !nextOfferPreview && nextStepHref && <FloatingAction href={nextStepHref} label="Découvrir la prochaine étape" />}
        </main>
        </LocaleAlternative>
      </div>
    </div>
  );
}
