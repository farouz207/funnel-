import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutLauncher } from "@/components/offers/checkout-launcher";
import { MobileStickyCta } from "@/components/offers/mobile-sticky-cta";
import { ProductCover } from "@/components/catalog/product-cover";
import { BloomHeader } from "@/components/ui/bloom-header";
import { Reveal } from "@/components/ui/reveal";
import { getCommerceMode } from "@/lib/bloom/commerce-mode";
import { getTestOrderForCurrentSession } from "@/lib/bloom/test-orders";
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
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Charisme et séduction",
  description:
    "Une proposition facultative pour approfondir ta présence, ton charisme et la qualité de tes relations.",
  robots: { index: false, follow: false },
};

interface OffreCharismePageProps {
  searchParams: Promise<{ sale?: string; test_order?: string }>;
}

export default async function OffreCharismePage({
  searchParams,
}: OffreCharismePageProps) {
  const { sale, test_order } = await searchParams;
  const commerceMode = getCommerceMode();
  const productId = getChariowProductId("charisme");

  const [profile, chariowProduct, syncedSale, guideTestOrder] = await Promise.all([
    getSessionContactProfile(),
    productId ? getChariowProduct(productId) : Promise.resolve(null),
    sale && commerceMode === "live"
      ? verifyAndSyncChariowSale(sale)
      : Promise.resolve({ contactId: null, paidProductCode: null }),
    test_order
      ? getTestOrderForCurrentSession(test_order)
      : Promise.resolve(null),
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
  const visualUrl = productId && chariowProduct?.id === productId
    ? getExactProductCoverUrl(productId, chariowProduct)
    : null;

  const confirmationHref = guideTestOrder
    ? `/confirmation?test_order=${encodeURIComponent(guideTestOrder.id)}`
    : sale && commerceMode === "live"
      ? `/confirmation?sale=${encodeURIComponent(sale)}`
      : "/confirmation";

  return (
    <div className="min-h-dvh bg-[#1C1A17] pb-24 text-[#F3EFE6] md:pb-0">
      <div className="mx-auto max-w-[1020px] px-5 py-6 sm:px-10 sm:py-10">
        <BloomHeader stage="charisme" theme="dark" />

        {guideConfirmed && (
          <Reveal>
            <div className="mt-6 border-l-2 border-[#D9805F] pl-4 text-sm leading-relaxed text-[#F3EFE6]/90">
              Ton achat de <strong>Parle, Ose, Impact</strong> est confirmé —
              tu vas recevoir tes accès par email via Chariow. Voici la suite
              logique, entièrement facultative.
            </div>
          </Reveal>
        )}

        {test_order && (
          <Reveal>
            <div className="mt-6 border-l-2 border-[#D9805F] pl-4 text-sm leading-relaxed text-[#F3EFE6]/90">
              {guideTestOrder?.productCode === "guide" &&
              guideTestOrder.verificationStatus === "verified" ? (
                <>
                  Commande de test vérifiée pour <strong>{guideTestOrder.productName}</strong>.
                  Elle reste <strong>non payée</strong> et n’a déclenché aucune livraison.
                  Cette étape complémentaire reste facultative.
                </>
              ) : (
                <>
                  La commande de test précédente n’a pas pu être vérifiée pour cette
                  session. Aucun paiement ni accès n’est confirmé.
                </>
              )}
            </div>
          </Reveal>
        )}

        {!guideConfirmed && sale && commerceMode === "live" && (
          <Reveal>
            <div className="mt-6 border-l-2 border-[#D8CFC0]/40 pl-4 text-sm leading-relaxed text-[#F3EFE6]/80">
              Ton paiement est en cours de vérification auprès de Chariow. Dès
              confirmation par l’opérateur, tu recevras ton accès par email.
            </div>
          </Reveal>
        )}

        <main className="grid grid-cols-1 gap-8 py-6 md:grid-cols-12 md:items-start md:gap-14 md:py-14">
          {/* Colonne gauche sticky sur desktop */}
          <aside className="hidden md:sticky md:top-10 md:col-span-5 md:block">
            <Reveal>
              <ProductCover productId={productId ?? "charisme"} productName={chariowProduct?.name ?? config.title} src={visualUrl} className="rounded-2xl" />

              <ul className="mt-6 divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15 text-xs text-[#F3EFE6]/70">
                {config.reassurancePoints.map((point) => (
                  <li key={point} className="py-3">
                    <LocalText>{point}</LocalText>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          {/* Colonne droite */}
          <div className="space-y-10 md:col-span-7 md:space-y-12">
            <Reveal>
              <section className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9805F]">
                    En complément de Parle, Ose, Impact
                  </p>
                  <h1 className="font-serif text-[2.15rem] leading-[1.08] tracking-[-0.015em] text-[#F3EFE6] sm:text-[3rem]">
                    {config.title}
                  </h1>
                  <p className="text-[0.96875rem] leading-[1.68] text-[#F3EFE6]/80 sm:text-[1.0625rem]">
                    <LocalText>{config.subtitle}</LocalText>
                  </p>
                </div>

                {/* Carte compacte Mobile */}
                <div className="flex items-center gap-4 border-y border-[#D8CFC0]/20 py-4 md:hidden">
                  <div className="w-20 shrink-0"><ProductCover productId={productId ?? "charisme"} productName={chariowProduct?.name ?? config.title} src={visualUrl} /></div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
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
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#D9805F] px-5 py-2 text-xs font-medium text-[#1C1A17] transition-colors active:bg-[#F3EFE6]"
                    >
                      <span>Obtenir — {displayPrice}</span>
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* Positionnement en 5 axes (table éditoriale sobre) */}
            <Reveal delay={0.06}>
              <section className="space-y-4 border-t border-[#D8CFC0]/20 pt-8">
                <h2 className="font-serif text-xl text-[#F3EFE6] sm:text-2xl">
                  <LocalText>{config.themesHeading}</LocalText>
                </h2>
                <div className="divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15">
                  {config.themes.map((theme) => (
                    <div
                      key={theme.number}
                      className="flex items-baseline gap-4 py-3.5"
                    >
                      <span className="font-serif text-sm italic text-[#D9805F]">
                        {theme.number}
                      </span>
                      <span className="text-sm text-[#F3EFE6]/85">
                        <LocalText>{theme.title}</LocalText>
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
                  <LocalText>{config.benefitsHeading}</LocalText>
                </h2>
                <ul className="divide-y divide-[#D8CFC0]/15 border-y border-[#D8CFC0]/15 text-sm text-[#F3EFE6]/80">
                  {config.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 py-3.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9805F]"
                      />
                      <span className="leading-relaxed"><LocalText>{benefit}</LocalText></span>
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
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-serif text-3xl text-[#F3EFE6] sm:text-4xl">
                      {displayPrice}
                    </span>
                    <span className="text-base text-[#F3EFE6]/45 line-through">
                      {config.anchorPriceFormatted}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#F3EFE6]/65">
                    {commerceMode === "test"
                      ? "Mode test : aucune transaction ni livraison ne sera déclenchée."
                      : commerceMode === "live"
                        ? "Complément facultatif · Accès envoyé après confirmation du paiement."
                        : "Les paiements sont temporairement désactivés dans cet environnement."}
                  </p>
                </div>

                <CheckoutLauncher
                  productCode="charisme"
                  ctaLabel={
                    commerceMode === "test"
                      ? "Créer une commande de test"
                      : commerceMode === "live"
                        ? `Obtenir — ${displayPrice}`
                        : "Paiement désactivé"
                  }
                  initialFirstName={profile?.firstName}
                  initialEmail={profile?.email}
                  variant="dark"
                  mode={commerceMode}
                  nextTestRoute="/confirmation"
                />
              </section>
            </Reveal>

            <div className="pt-1">
              <Link
                href={confirmationHref}
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#D8CFC0]/25 px-6 py-2.5 text-center text-sm text-[#F3EFE6]/75 transition-colors hover:border-[#F3EFE6]/60 hover:text-[#F3EFE6] sm:w-auto"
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
        variant="dark"
      />
    </div>
  );
}
