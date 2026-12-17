import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutLauncher } from "@/components/offers/checkout-launcher";
import { getChariowProductId, OFFERS_CONFIG } from "@/lib/bloom/offers";
import { getSessionContactProfile } from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guide de confiance",
  description:
    "Découvre le Guide de confiance Bloom et pose des bases solides pour t’exprimer avec calme et assurance.",
};

export default async function OffreGuidePage() {
  const productId = getChariowProductId("guide");
  const [profile, chariowProduct] = await Promise.all([
    getSessionContactProfile(),
    productId ? getChariowProduct(productId) : Promise.resolve(null),
  ]);

  const config = OFFERS_CONFIG.guide;
  const displayTitle = chariowProduct?.name || config.title;
  const displayPrice =
    chariowProduct?.priceFormatted || config.defaultPriceFormatted;
  const visualUrl =
    chariowProduct?.coverUrl || chariowProduct?.thumbnailUrl || null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[920px] px-6 py-10 sm:px-10 sm:py-14">
        <header className="flex items-center justify-between border-b border-[#D8CFC0] pb-5">
          <span className="text-xs font-medium uppercase tracking-[0.22em] text-[#1C1A17]/65">
            Bloom
          </span>
          <Link
            href="/webinaire"
            className="text-xs text-[#1C1A17]/65 underline decoration-[#D8CFC0] underline-offset-4 transition-colors hover:text-[#B84A2E]"
          >
            Revenir à la vidéo
          </Link>
        </header>

        <main className="grid grid-cols-1 gap-12 py-12 md:grid-cols-12 md:gap-14">
          {/* Colonne visuel */}
          <div className="md:col-span-5">
            {visualUrl ? (
              <div className="overflow-hidden border border-[#D8CFC0] bg-[#1C1A17]/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={visualUrl}
                  alt={displayTitle}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/5] flex-col justify-between border border-[#D8CFC0] bg-[#1C1A17] p-8 text-[#F3EFE6]">
                <span className="text-[0.6875rem] uppercase tracking-[0.24em] text-[#D9805F]">
                  Édition Bloom
                </span>
                <div className="space-y-3">
                  <p className="font-serif text-3xl leading-tight">
                    Guide de confiance
                  </p>
                  <p className="text-xs leading-relaxed text-[#F3EFE6]/70">
                    Comprendre ses blocages, structurer sa prise de parole et
                    s’affirmer sans jouer un rôle.
                  </p>
                </div>
                <span className="border-t border-[#D8CFC0]/20 pt-4 text-[0.6875rem] uppercase tracking-[0.2em] text-[#F3EFE6]/55">
                  Format numérique
                </span>
              </div>
            )}
          </div>

          {/* Colonne présentation & checkout */}
          <div className="space-y-8 md:col-span-7">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
                Offre à disponibilité limitée
              </p>
              <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17] sm:text-[2.45rem]">
                {displayTitle}
              </h1>
              <p className="text-base leading-relaxed text-[#1C1A17]/80">
                {config.subtitle}
              </p>
            </div>

            <div className="space-y-3 border-y border-[#D8CFC0] py-5 text-sm text-[#1C1A17]/85">
              <p className="font-medium text-[#1C1A17]">
                Ce que tu reçois immédiatement :
              </p>
              <ul className="space-y-2.5 pl-4">
                <li className="list-disc">
                  Le guide complet en format numérique, consultable sur mobile
                  et ordinateur.
                </li>
                <li className="list-disc">
                  Des repères concrets pour calmer l’appréhension avant de
                  prendre la parole.
                </li>
                <li className="list-disc">
                  Des exercices applicables dès tes prochains échanges
                  personnels ou professionnels.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-base text-[#1C1A17]/45 line-through">
                  {config.anchorPriceFormatted}
                </span>
                <span className="font-serif text-3xl text-[#1C1A17]">
                  {displayPrice}
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]">
                  Session en cours
                </span>
              </div>
              <p className="text-xs text-[#1C1A17]/65">
                Accès réservé aux participants de cette session. Livraison
                automatique par email dès confirmation du paiement.
              </p>
            </div>

            <CheckoutLauncher
              productCode="guide"
              ctaLabel={`Accéder au guide — ${displayPrice}`}
              initialFirstName={profile?.firstName}
              initialEmail={profile?.email}
            />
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
    </div>
  );
}
