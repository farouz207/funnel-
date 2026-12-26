import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutLauncher } from "@/components/offers/checkout-launcher";
import { MobileStickyCta } from "@/components/offers/mobile-sticky-cta";
import { ProductCover } from "@/components/catalog/product-cover";
import { BloomHeader } from "@/components/ui/bloom-header";
import { Reveal } from "@/components/ui/reveal";
import { getCommerceMode } from "@/lib/bloom/commerce-mode";
import {
  formatOfferPrice,
  getChariowProductId,
  OFFERS_CONFIG,
} from "@/lib/bloom/offers";
import { getSessionContactProfile } from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parle, Ose, Impact",
  description:
    "Découvre Parle, Ose, Impact : le guide pratique pour prendre la parole avec clarté, assurance et impact.",
  alternates: { canonical: "/offre-guide" },
  openGraph: {
    title: "Parle, Ose, Impact — Bloom",
    description: "Le guide pratique pour prendre la parole avec clarté, assurance et impact.",
    url: "/offre-guide",
    images: ["/opengraph-image"],
  },
};

export default async function OffreGuidePage() {
  const productId = getChariowProductId("guide");
  const [profile, chariowProduct] = await Promise.all([
    getSessionContactProfile(),
    productId ? getChariowProduct(productId) : Promise.resolve(null),
  ]);

  const config = OFFERS_CONFIG.guide;
  const commerceMode = getCommerceMode();
  const displayPrice = formatOfferPrice({
    priceValue: chariowProduct?.priceValue,
    currency: chariowProduct?.currency,
    fallbackFormatted: config.defaultPriceFormatted,
  });
  const visualUrl = productId && chariowProduct?.id === productId
    ? getExactProductCoverUrl(productId, chariowProduct)
    : null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] pb-24 text-[#1C1A17] md:pb-0">
      <div className="mx-auto max-w-[1020px] px-5 py-6 sm:px-10 sm:py-10">
        <BloomHeader
          stage="guide"
          theme="light"
          rightAction={{
            href: "/webinaire",
            label: "Revenir à la vidéo",
          }}
        />

        <main className="grid grid-cols-1 gap-8 py-6 md:grid-cols-12 md:items-start md:gap-14 md:py-14">
          {/* Colonne gauche sticky sur desktop : visuel 1:1 épuré */}
          <aside className="hidden md:sticky md:top-10 md:col-span-5 md:block">
            <Reveal>
              <ProductCover productId={productId ?? "guide"} productName={chariowProduct?.name ?? config.title} src={visualUrl} className="rounded-2xl" />

              <ul className="mt-6 divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-xs text-[#1C1A17]/75">
                {config.reassurancePoints.map((point) => (
                  <li key={point} className="py-3">
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          {/* Colonne droite */}
          <div className="space-y-10 md:col-span-7 md:space-y-12">
            {/* 1. Ouverture + bloc compact mobile */}
            <Reveal>
              <section className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                    Le guide pratique Bloom
                  </p>
                  <h1 className="font-serif text-[2.15rem] leading-[1.08] tracking-[-0.015em] text-[#1C1A17] sm:text-[3rem]">
                    {config.title}
                  </h1>
                  <p className="text-[0.96875rem] leading-[1.68] text-[#1C1A17]/80 sm:text-[1.0625rem]">
                    {config.subtitle}
                  </p>
                </div>

                {/* Aperçu compact Mobile : photo 1:1 + prix + action directe */}
                <div className="flex items-center gap-4 border-y border-[#D8CFC0] py-4 md:hidden">
                  <div className="w-20 shrink-0"><ProductCover productId={productId ?? "guide"} productName={chariowProduct?.name ?? config.title} src={visualUrl} /></div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-serif text-2xl text-[#1C1A17]">
                        {displayPrice}
                      </span>
                      <span className="text-xs text-[#1C1A17]/45 line-through">
                        {config.anchorPriceFormatted}
                      </span>
                    </div>
                    <p className="text-xs leading-snug text-[#1C1A17]/70">
                      Accès immédiat par email · Mobile Money & carte
                    </p>
                    <a
                      href="#commander-guide"
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#B84A2E] px-5 py-2 text-xs font-medium text-[#F3EFE6] transition-colors active:bg-[#1C1A17]"
                    >
                      <span>Obtenir — {displayPrice}</span>
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>

                {/* Ancrage desktop */}
                <div className="hidden flex-wrap items-center gap-4 pt-1 md:flex">
                  <a
                    href="#commander-guide"
                    className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-[#1C1A17] px-8 py-3 text-sm font-medium text-[#F3EFE6] transition-all hover:-translate-y-0.5 hover:bg-[#B84A2E]"
                  >
                    <span>Obtenir — {displayPrice}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                  <span className="text-sm text-[#1C1A17]/45 line-through">
                    {config.anchorPriceFormatted}
                  </span>
                </div>
              </section>
            </Reveal>

            {/* 2. Sommaire / 7 grands thèmes (table des matières éditoriale sans cartes empilées) */}
            <Reveal delay={0.06}>
              <section className="space-y-4 border-t border-[#D8CFC0] pt-8">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl text-[#1C1A17] sm:text-2xl">
                    {config.themesHeading}
                  </h2>
                  {config.themesDisclaimer && (
                    <p className="text-xs text-[#1C1A17]/60">
                      {config.themesDisclaimer}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-x-10 border-t border-[#D8CFC0] sm:grid-cols-2">
                  {config.themes.map((theme, idx) => (
                    <div
                      key={theme.number}
                      className={`flex items-baseline gap-3.5 border-b border-[#D8CFC0] py-3.5 ${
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
                    <li key={benefit} className="flex items-start gap-3 py-3.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B84A2E]"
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
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-serif text-3xl text-[#1C1A17] sm:text-4xl">
                      {displayPrice}
                    </span>
                    <span className="text-base text-[#1C1A17]/45 line-through">
                      {config.anchorPriceFormatted}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#1C1A17]/65">
                    {commerceMode === "test"
                      ? "Mode test : aucune transaction ni livraison ne sera déclenchée."
                      : commerceMode === "live"
                        ? "Accès numérique envoyé après confirmation du paiement · Exercices et plan d’action inclus."
                        : "Les paiements sont temporairement désactivés dans cet environnement."}
                  </p>
                </div>

                <CheckoutLauncher
                  productCode="guide"
                  ctaLabel={
                    commerceMode === "test"
                      ? "Créer une commande de test"
                      : commerceMode === "live"
                        ? `Obtenir — ${displayPrice}`
                        : "Paiement désactivé"
                  }
                  initialFirstName={profile?.firstName}
                  initialEmail={profile?.email}
                  mode={commerceMode}
                  nextTestRoute="/offre-charisme"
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
        ctaLabel={
          commerceMode === "test"
            ? "Tester la commande"
            : commerceMode === "live"
              ? `Obtenir — ${displayPrice}`
              : "Indisponible"
        }
        helperText={
          commerceMode === "test"
            ? "Simulation sans paiement ni livraison"
            : commerceMode === "live"
              ? "Accès après paiement"
              : "Paiement désactivé"
        }
        variant="light"
      />
    </div>
  );
}
