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
import { getSessionContactProfile } from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parle, Ose, Impact",
  description:
    "Découvre Parle, Ose, Impact : le guide pratique pour prendre la parole avec clarté, assurance et impact.",
};

export default async function OffreGuidePage() {
  const productId = getChariowProductId("guide");
  const [profile, chariowProduct] = await Promise.all([
    getSessionContactProfile(),
    productId ? getChariowProduct(productId) : Promise.resolve(null),
  ]);

  const config = OFFERS_CONFIG.guide;
  const displayPrice = formatOfferPrice({
    priceValue: chariowProduct?.priceValue,
    currency: chariowProduct?.currency,
    fallbackFormatted: config.defaultPriceFormatted,
  });
  const visualUrl =
    chariowProduct?.thumbnailUrl || chariowProduct?.coverUrl || null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] pb-24 text-[#1C1A17] md:pb-0">
      <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-10 sm:py-10">
        <header className="flex items-center justify-between border-b border-[#D8CFC0] pb-4">
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#1C1A17]">
            Bloom
          </span>
          <Link
            href="/webinaire"
            className="text-xs text-[#1C1A17]/65 underline decoration-[#D8CFC0] underline-offset-4 transition-colors hover:text-[#B84A2E]"
          >
            Revenir à la vidéo
          </Link>
        </header>

        <main className="grid grid-cols-1 gap-8 py-6 md:grid-cols-12 md:items-start md:gap-14 md:py-14">
          {/* Colonne gauche sticky sur desktop uniquement */}
          <aside className="hidden md:sticky md:top-10 md:col-span-5 md:block">
            <Reveal>
              {visualUrl ? (
                <div className="overflow-hidden rounded-2xl border border-[#D8CFC0] bg-[#EAE3D5]/70 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visualUrl}
                    alt={config.title}
                    className="aspect-square w-full rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/5] flex-col justify-between rounded-2xl border border-[#D8CFC0] bg-[#1C1A17] p-8 text-[#F3EFE6]">
                  <span className="text-[0.6875rem] uppercase tracking-[0.24em] text-[#D9805F]">
                    Édition Bloom
                  </span>
                  <div className="space-y-3">
                    <p className="font-serif text-3xl leading-tight">
                      {config.title}
                    </p>
                    <p className="text-xs leading-relaxed text-[#F3EFE6]/70">
                      {config.subtitle}
                    </p>
                  </div>
                  <span className="border-t border-[#D8CFC0]/20 pt-4 text-[0.6875rem] uppercase tracking-[0.2em] text-[#F3EFE6]/55">
                    Édition numérique Bloom
                  </span>
                </div>
              )}

              <ul className="mt-6 divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-xs text-[#1C1A17]/75">
                {config.reassurancePoints.map((point) => (
                  <li key={point} className="flex items-center gap-3 py-3">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B84A2E]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          {/* Colonne droite (mobile-first : titre + prix + visuel compact tout en haut) */}
          <div className="space-y-9 md:col-span-7 md:space-y-12">
            {/* 1. Ouverture + aperçu immédiat mobile */}
            <Reveal>
              <section className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                    {config.eyebrow}
                  </p>
                  <h1 className="font-serif text-[2rem] leading-[1.1] tracking-[-0.015em] text-[#1C1A17] sm:text-[2.85rem]">
                    {config.title}
                  </h1>
                  <p className="text-[0.95rem] leading-relaxed text-[#1C1A17]/80 sm:text-[1.0625rem]">
                    {config.subtitle}
                  </p>
                </div>

                {/* Carte compacte Mobile : couverture + prix + action rapide */}
                <div className="flex items-center gap-4 rounded-2xl border border-[#D8CFC0] bg-[#FAF7F0] p-3.5 md:hidden">
                  {visualUrl && (
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#D8CFC0] bg-[#EAE3D5]/70 p-1">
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
                      <span className="font-serif text-2xl text-[#1C1A17]">
                        {displayPrice}
                      </span>
                      <span className="text-xs text-[#1C1A17]/45 line-through">
                        {config.anchorPriceFormatted}
                      </span>
                    </div>
                    <p className="text-xs leading-snug text-[#1C1A17]/70">
                      Accès immédiat par email · Paiement Mobile Money & carte
                    </p>
                    <a
                      href="#commander-guide"
                      className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full bg-[#B84A2E] px-4 py-2 text-xs font-medium text-[#F3EFE6] transition-colors active:bg-[#1C1A17]"
                    >
                      <span>Obtenir — {displayPrice}</span>
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>

                {/* Bouton d'ancrage desktop */}
                <div className="hidden pt-1 md:block">
                  <a
                    href="#commander-guide"
                    className="inline-flex items-center gap-2 rounded-full border border-[#B84A2E]/35 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E] transition-colors hover:bg-[#B84A2E] hover:text-[#F3EFE6]"
                  >
                    <span>Obtenir — {displayPrice}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </section>
            </Reveal>

            {/* 2. Les 7 grands thèmes */}
            <Reveal delay={0.06}>
              <section className="space-y-4 border-t border-[#D8CFC0] pt-7">
                <div className="space-y-1.5">
                  <h2 className="font-serif text-xl text-[#1C1A17] sm:text-2xl">
                    {config.themesHeading}
                  </h2>
                  {config.themesDisclaimer && (
                    <p className="text-xs text-[#1C1A17]/60">
                      {config.themesDisclaimer}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-x-8 border-t border-[#D8CFC0] sm:grid-cols-2">
                  {config.themes.map((theme, idx) => (
                    <div
                      key={theme.number}
                      className={`flex items-baseline gap-3.5 border-b border-[#D8CFC0] py-3 ${
                        idx === config.themes.length - 1 ? "sm:col-span-2" : ""
                      }`}
                    >
                      <span className="font-serif text-sm italic text-[#B84A2E]">
                        {theme.number}
                      </span>
                      <span className="text-sm leading-snug text-[#1C1A17]/85">
                        {theme.title}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </Reveal>

            {/* 3. Bénéfices concrets */}
            <Reveal delay={0.1}>
              <section className="space-y-4">
                <h2 className="font-serif text-xl text-[#1C1A17] sm:text-2xl">
                  {config.benefitsHeading}
                </h2>
                <ul className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-sm text-[#1C1A17]/85">
                  {config.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 py-3">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B84A2E]"
                      />
                      <span className="leading-relaxed">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>

            {/* 4. Bloc commande dédié */}
            <Reveal delay={0.14}>
              <section
                id="commander-guide"
                className="scroll-mt-6 space-y-6 rounded-2xl border border-[#D8CFC0] bg-[#FAF7F0] p-5 sm:p-8"
              >
                <div className="space-y-2 border-b border-[#D8CFC0] pb-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                    Finaliser ta commande
                  </p>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-base text-[#1C1A17]/45 line-through">
                      {config.anchorPriceFormatted}
                    </span>
                    <span className="font-serif text-3xl text-[#1C1A17] sm:text-4xl">
                      {displayPrice}
                    </span>
                    <span className="rounded-full bg-[#B84A2E]/10 px-3 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-[#B84A2E]">
                      Offre actuelle
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#1C1A17]/65">
                    Livraison numérique immédiate par email · Exercices et plan
                    d’action inclus.
                  </p>
                </div>

                <CheckoutLauncher
                  productCode="guide"
                  ctaLabel={`Obtenir — ${displayPrice}`}
                  initialFirstName={profile?.firstName}
                  initialEmail={profile?.email}
                />
              </section>
            </Reveal>
          </div>
        </main>

        <footer className="border-t border-[#D8CFC0] pt-6 text-xs text-[#1C1A17]/55">
          <Link
            href="/confidentialite"
            className="underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]"
          >
            Confidentialité et conditions d’accès
          </Link>
        </footer>
      </div>

      <MobileStickyCta
        targetId="commander-guide"
        priceFormatted={displayPrice}
        anchorPriceFormatted={config.anchorPriceFormatted}
        ctaLabel={`Obtenir — ${displayPrice}`}
        variant="light"
      />
    </div>
  );
}
