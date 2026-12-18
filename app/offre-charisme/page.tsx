import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutLauncher } from "@/components/offers/checkout-launcher";
import { MobileStickyCta } from "@/components/offers/mobile-sticky-cta";
import { Reveal } from "@/components/ui/reveal";
import {
  formatOfferPrice,
  getChariowProductId,
  OFFERS_CONFIG,
} from "@/lib/bloom/offers";
import {
  getSessionContactProfile,
  getVerifiedPaidOrders,
  verifyAndSyncChariowSale,
} from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Charisme et séduction",
  description:
    "Étape complémentaire facultative pour approfondir ta présence, ton charisme et la qualité de tes relations.",
};

interface OffreCharismePageProps {
  searchParams: Promise<{ sale?: string }>;
}

export default async function OffreCharismePage({
  searchParams,
}: OffreCharismePageProps) {
  const { sale } = await searchParams;
  const productId = getChariowProductId("charisme");

  const [profile, chariowProduct, syncedSale] = await Promise.all([
    getSessionContactProfile(),
    productId ? getChariowProduct(productId) : Promise.resolve(null),
    sale
      ? verifyAndSyncChariowSale(sale)
      : Promise.resolve({ contactId: null, paidProductCode: null }),
  ]);

  const effectiveContactId = profile?.contactId || syncedSale.contactId;
  const paidOrders = effectiveContactId
    ? await getVerifiedPaidOrders(effectiveContactId)
    : [];

  const guideConfirmed =
    syncedSale.paidProductCode === "guide" ||
    paidOrders.some((order) => order.productCode === "guide");

  const config = OFFERS_CONFIG.charisme;
  const displayPrice = formatOfferPrice({
    priceValue: chariowProduct?.priceValue,
    currency: chariowProduct?.currency,
    fallbackFormatted: config.defaultPriceFormatted,
  });
  const visualUrl =
    chariowProduct?.thumbnailUrl || chariowProduct?.coverUrl || null;

  const confirmationHref = sale
    ? `/confirmation?sale=${encodeURIComponent(sale)}`
    : "/confirmation";

  return (
    <div className="min-h-dvh bg-[#1C1A17] pb-24 text-[#F3EFE6] md:pb-0">
      <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-10 sm:py-10">
        <header className="flex items-center justify-between border-b border-[#D8CFC0]/20 pb-4">
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9805F]">
            Bloom
          </span>
          <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-[#F3EFE6]/50">
            Étape complémentaire
          </span>
        </header>

        {guideConfirmed && (
          <Reveal>
            <div className="mt-6 rounded-xl border border-[#D9805F]/35 bg-[#25221D] px-4 py-3.5 text-sm leading-relaxed text-[#F3EFE6]/90 sm:px-5">
              Ton achat de <strong>Parle, Ose, Impact</strong> est confirmé —
              tu vas recevoir tes accès par email via Chariow. Découvre cette
              ressource complémentaire facultative.
            </div>
          </Reveal>
        )}

        {!guideConfirmed && sale && (
          <Reveal>
            <div className="mt-6 rounded-xl border border-[#D8CFC0]/25 bg-[#25221D] px-4 py-3.5 text-sm leading-relaxed text-[#F3EFE6]/80 sm:px-5">
              Ton paiement est en cours de vérification auprès de Chariow. Dès
              confirmation par l’opérateur, tu recevras ton accès par email.
            </div>
          </Reveal>
        )}

        <main className="grid grid-cols-1 gap-8 py-6 md:grid-cols-12 md:items-start md:gap-14 md:py-14">
          {/* Colonne gauche sticky sur desktop uniquement */}
          <aside className="hidden md:sticky md:top-10 md:col-span-5 md:block">
            <Reveal>
              {visualUrl ? (
                <div className="overflow-hidden rounded-2xl border border-[#D8CFC0]/20 bg-[#25221D] p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visualUrl}
                    alt={config.title}
                    className="aspect-square w-full rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/5] flex-col justify-between rounded-2xl border border-[#D8CFC0]/20 bg-[#25221D] p-8">
                  <span className="text-[0.6875rem] uppercase tracking-[0.24em] text-[#D9805F]">
                    Étape 02 — Bloom
                  </span>
                  <div className="space-y-3">
                    <p className="font-serif text-3xl leading-tight text-[#F3EFE6]">
                      {config.title}
                    </p>
                    <p className="text-xs leading-relaxed text-[#F3EFE6]/70">
                      {config.subtitle}
                    </p>
                  </div>
                  <span className="border-t border-[#D8CFC0]/15 pt-4 text-[0.6875rem] uppercase tracking-[0.2em] text-[#F3EFE6]/55">
                    Complément facultatif
                  </span>
                </div>
              )}

              <ul className="mt-6 divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15 text-xs text-[#F3EFE6]/75">
                {config.reassurancePoints.map((point) => (
                  <li key={point} className="flex items-center gap-3 py-3">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9805F]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          {/* Colonne droite */}
          <div className="space-y-9 md:col-span-7 md:space-y-12">
            <Reveal>
              <section className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9805F]">
                    {config.eyebrow}
                  </p>
                  <h1 className="font-serif text-[2rem] leading-[1.1] tracking-[-0.015em] text-[#F3EFE6] sm:text-[2.85rem]">
                    {config.title}
                  </h1>
                  <p className="text-[0.95rem] leading-relaxed text-[#F3EFE6]/80 sm:text-[1.0625rem]">
                    {config.subtitle}
                  </p>
                </div>

                {/* Carte compacte Mobile */}
                <div className="flex items-center gap-4 rounded-2xl border border-[#D8CFC0]/20 bg-[#25221D] p-3.5 md:hidden">
                  {visualUrl && (
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8CFC0]/20 bg-[#1C1A17] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visualUrl}
                        alt={config.title}
                        className="h-full w-full rounded-lg object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-serif text-2xl text-[#F3EFE6]">
                        {displayPrice}
                      </span>
                      <span className="text-xs text-[#F3EFE6]/45 line-through">
                        {config.anchorPriceFormatted}
                      </span>
                    </div>
                    <p className="text-xs leading-snug text-[#F3EFE6]/70">
                      Complément facultatif · Accès immédiat par email
                    </p>
                    <a
                      href="#commander-charisme"
                      className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full bg-[#D9805F] px-4 py-2 text-xs font-medium text-[#1C1A17] transition-colors active:bg-[#F3EFE6]"
                    >
                      <span>Obtenir — {displayPrice}</span>
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* Positionnement vérifié en 5 axes */}
            <Reveal delay={0.06}>
              <section className="space-y-4 border-t border-[#D8CFC0]/20 pt-7">
                <h2 className="font-serif text-xl text-[#F3EFE6] sm:text-2xl">
                  {config.themesHeading}
                </h2>
                <div className="divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15">
                  {config.themes.map((theme) => (
                    <div
                      key={theme.number}
                      className="flex items-baseline gap-4 py-3"
                    >
                      <span className="font-serif text-sm italic text-[#D9805F]">
                        {theme.number}
                      </span>
                      <span className="text-sm text-[#F3EFE6]/85">
                        {theme.title}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </Reveal>

            {/* Différenciation par rapport au Guide 1 */}
            <Reveal delay={0.1}>
              <section className="space-y-4">
                <h2 className="font-serif text-xl text-[#F3EFE6] sm:text-2xl">
                  {config.benefitsHeading}
                </h2>
                <ul className="divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15 text-sm text-[#F3EFE6]/80">
                  {config.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 py-3">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9805F]"
                      />
                      <span className="leading-relaxed">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            {/* Bloc commande dédié */}
            <Reveal delay={0.14}>
              <section
                id="commander-charisme"
                className="scroll-mt-6 space-y-6 rounded-2xl border border-[#D8CFC0]/25 bg-[#25221D] p-5 sm:p-8"
              >
                <div className="space-y-2 border-b border-[#D8CFC0]/15 pb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9805F]">
                    Ajouter cette étape (facultatif)
                  </p>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-base text-[#F3EFE6]/45 line-through">
                      {config.anchorPriceFormatted}
                    </span>
                    <span className="font-serif text-3xl text-[#F3EFE6] sm:text-4xl">
                      {displayPrice}
                    </span>
                    <span className="rounded-full bg-[#D9805F]/15 px-3 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-[#D9805F]">
                      Offre de session
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#F3EFE6]/65">
                    Complément facultatif · Accès immédiat par email après
                    confirmation.
                  </p>
                </div>

                <CheckoutLauncher
                  productCode="charisme"
                  ctaLabel={`Obtenir — ${displayPrice}`}
                  initialFirstName={profile?.firstName}
                  initialEmail={profile?.email}
                  variant="dark"
                />
              </section>
            </Reveal>

            <div className="pt-1">
              <Link
                href={confirmationHref}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#D8CFC0]/25 px-6 py-2.5 text-center text-sm text-[#F3EFE6]/75 transition-colors hover:border-[#F3EFE6]/60 hover:text-[#F3EFE6] sm:w-auto"
              >
                Non merci, accéder directement à ma confirmation →
              </Link>
            </div>
          </div>
        </main>
      </div>

      <MobileStickyCta
        targetId="commander-charisme"
        priceFormatted={displayPrice}
        anchorPriceFormatted={config.anchorPriceFormatted}
        ctaLabel={`Obtenir — ${displayPrice}`}
        variant="dark"
      />
    </div>
  );
}
