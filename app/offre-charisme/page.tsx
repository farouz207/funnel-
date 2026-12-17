import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutLauncher } from "@/components/offers/checkout-launcher";
import { getChariowProductId, OFFERS_CONFIG } from "@/lib/bloom/offers";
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
  const displayTitle = chariowProduct?.name || config.title;
  const displayPrice =
    chariowProduct?.priceFormatted || config.defaultPriceFormatted;
  const visualUrl =
    chariowProduct?.coverUrl || chariowProduct?.thumbnailUrl || null;

  const confirmationHref = sale
    ? `/confirmation?sale=${encodeURIComponent(sale)}`
    : "/confirmation";

  return (
    <div className="min-h-dvh bg-[#1C1A17] text-[#F3EFE6]">
      <div className="mx-auto max-w-[920px] px-6 py-10 sm:px-10 sm:py-14">
        <header className="flex items-center justify-between border-b border-[#D8CFC0]/20 pb-5">
          <span className="text-xs font-medium uppercase tracking-[0.24em] text-[#D9805F]">
            Bloom
          </span>
          <Link
            href={confirmationHref}
            className="text-xs text-[#F3EFE6]/65 underline decoration-[#D8CFC0]/25 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
          >
            Passer cette étape →
          </Link>
        </header>

        {guideConfirmed && (
          <div className="mt-8 border-l-2 border-[#D9805F] bg-[#25221D] px-5 py-4 text-sm text-[#F3EFE6]/90">
            Ton achat du <strong>Guide de confiance</strong> est bien confirmé.
            Tu recevras tes accès par email via Chariow. Avant de finaliser,
            découvre cette étape complémentaire facultative.
          </div>
        )}

        {!guideConfirmed && sale && (
          <div className="mt-8 border-l-2 border-[#D8CFC0]/40 bg-[#25221D] px-5 py-4 text-sm text-[#F3EFE6]/80">
            Nous attendons la confirmation définitive de ton paiement auprès de
            Chariow. Si tu viens de régler, la confirmation te sera envoyée par
            email dans quelques instants.
          </div>
        )}

        <main className="grid grid-cols-1 gap-12 py-12 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-5">
            {visualUrl ? (
              <div className="overflow-hidden border border-[#D8CFC0]/20 bg-[#25221D]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={visualUrl}
                  alt={displayTitle}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/5] flex-col justify-between border border-[#D8CFC0]/20 bg-[#25221D] p-8">
                <span className="text-[0.6875rem] uppercase tracking-[0.24em] text-[#D9805F]">
                  Programme Complémentaire
                </span>
                <div className="space-y-3">
                  <p className="font-serif text-3xl leading-tight text-[#F3EFE6]">
                    Charisme et séduction
                  </p>
                  <p className="text-xs leading-relaxed text-[#F3EFE6]/70">
                    Présence naturelle, magnétisme relationnel et aisance
                    dans tes échanges qui comptent.
                  </p>
                </div>
                <span className="border-t border-[#D8CFC0]/15 pt-4 text-[0.6875rem] uppercase tracking-[0.2em] text-[#F3EFE6]/55">
                  Accès facultatif
                </span>
              </div>
            )}
          </div>

          <div className="space-y-8 md:col-span-7">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D9805F]">
                Étape complémentaire — Disponibilité limitée
              </p>
              <h1 className="font-serif text-3xl leading-[1.15] text-[#F3EFE6] sm:text-[2.45rem]">
                {displayTitle}
              </h1>
              <p className="text-base leading-relaxed text-[#F3EFE6]/80">
                {config.subtitle}
              </p>
            </div>

            <div className="space-y-3 border-y border-[#D8CFC0]/20 py-5 text-sm text-[#F3EFE6]/85">
              <p className="font-medium text-[#F3EFE6]">
                Pourquoi aller plus loin dès aujourd’hui :
              </p>
              <ul className="space-y-2.5 pl-4 text-[#F3EFE6]/80">
                <li className="list-disc">
                  Approfondir ta posture, ton charisme et ta capacité à captiver
                  naturellement ton auditoire.
                </li>
                <li className="list-disc">
                  Créer des relations de qualité sans artifice ni manipulation.
                </li>
                <li className="list-disc">
                  Complément idéal après avoir posé les bases avec le Guide de
                  confiance.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-base text-[#F3EFE6]/45 line-through">
                  {config.anchorPriceFormatted}
                </span>
                <span className="font-serif text-3xl text-[#F3EFE6]">
                  {displayPrice}
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#D9805F]">
                  Offre de session
                </span>
              </div>
              <p className="text-xs text-[#F3EFE6]/60">
                Cette proposition est entièrement facultative. Tu peux
                l’ajouter maintenant ou passer directement à ta page de
                confirmation.
              </p>
            </div>

            <CheckoutLauncher
              productCode="charisme"
              ctaLabel={`Ajouter le programme — ${displayPrice}`}
              initialFirstName={profile?.firstName}
              initialEmail={profile?.email}
              variant="dark"
            />

            <div className="pt-1">
              <Link
                href={confirmationHref}
                className="inline-flex min-h-[44px] items-center text-sm text-[#F3EFE6]/70 underline decoration-[#D8CFC0]/30 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
              >
                Non merci, accéder directement à ma confirmation →
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
