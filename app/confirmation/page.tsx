import type { Metadata } from "next";
import Link from "next/link";
import { RefreshStatusButton } from "@/components/offers/refresh-status-button";
import { Reveal } from "@/components/ui/reveal";
import {
  formatOfferPrice,
  getChariowProductId,
  OFFERS_CONFIG,
  type OfferCode,
} from "@/lib/bloom/offers";
import {
  getSessionContactProfile,
  getVerifiedPaidOrders,
  verifyAndSyncChariowSale,
} from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmation de commande",
  description:
    "Récapitulatif vérifié de tes achats Bloom, accès aux ressources et invitation volontaire au canal WhatsApp.",
};

interface ConfirmationPageProps {
  searchParams: Promise<{ sale?: string }>;
}

export default async function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  const { sale } = await searchParams;
  const [profile, syncedSale] = await Promise.all([
    getSessionContactProfile(),
    sale
      ? verifyAndSyncChariowSale(sale)
      : Promise.resolve({ contactId: null, paidProductCode: null }),
  ]);

  const effectiveContactId = profile?.contactId || syncedSale.contactId;
  const paidOrders = effectiveContactId
    ? await getVerifiedPaidOrders(effectiveContactId)
    : [];

  const uniqueCodes = Array.from(
    new Set(paidOrders.map((o) => o.productCode)),
  ) as OfferCode[];

  const productVisuals: Partial<Record<OfferCode, string | null>> = {};
  await Promise.all(
    uniqueCodes.map(async (code) => {
      const pid = getChariowProductId(code);
      if (!pid) return;
      const p = await getChariowProduct(pid);
      productVisuals[code] = p?.thumbnailUrl || p?.coverUrl || null;
    }),
  );

  const whatsappChannelUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() || null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[780px] px-4 py-6 sm:px-10 sm:py-12">
        <header className="flex items-center justify-between border-b border-[#D8CFC0] pb-4">
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#1C1A17]">
            Bloom
          </span>
          <Link
            href="/parcours"
            className="text-xs text-[#1C1A17]/65 underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]"
          >
            Retour à l’accueil
          </Link>
        </header>

        <main className="space-y-9 py-7 sm:space-y-12 sm:py-10">
          {paidOrders.length > 0 ? (
            <Reveal>
              <div className="space-y-8">
                <section className="space-y-4">
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
                    Accès confirmé
                  </p>
                  <h1 className="font-serif text-[2rem] leading-[1.12] text-[#1C1A17] sm:text-[2.65rem]">
                    Merci{profile?.firstName ? `, ${profile.firstName}` : ""}.
                    Tes accès sont prêts.
                  </h1>
                  <p className="text-base leading-relaxed text-[#1C1A17]/80">
                    Voici le récapitulatif vérifié de ta commande. Chariow vient
                    également d’envoyer ton email de livraison contenant tes
                    liens de téléchargement.
                  </p>
                </section>

                <section className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0]">
                  {paidOrders.map((order) => {
                    const offer = OFFERS_CONFIG[order.productCode];
                    const thumb = productVisuals[order.productCode];
                    const formattedAmount = formatOfferPrice({
                      priceValue: order.amountMinor,
                      currency: order.currency,
                      fallbackFormatted: offer.defaultPriceFormatted,
                    });

                    return (
                      <div
                        key={order.id}
                        className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-4">
                          {thumb && (
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#D8CFC0] bg-[#EAE3D5]/70 p-1">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumb}
                                alt={offer.title}
                                className="h-full w-full object-contain"
                              />
                            </div>
                          )}
                          <div className="min-w-0 space-y-1">
                            <p className="font-serif text-xl text-[#1C1A17]">
                              {offer.title}
                            </p>
                            <p className="break-all text-xs text-[#1C1A17]/60">
                              Référence : {order.externalOrderId} ·{" "}
                              {formattedAmount}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex w-fit items-center rounded-full border border-[#B84A2E]/40 bg-[#B84A2E]/[0.06] px-3.5 py-1 text-xs font-medium text-[#B84A2E]">
                          Paiement confirmé
                        </span>
                      </div>
                    );
                  })}
                </section>
              </div>
            </Reveal>
          ) : (
            <Reveal>
              <section className="space-y-6 border-l-2 border-[#B84A2E] pl-6">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
                    Statut en attente
                  </p>
                  <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17]">
                    {sale
                      ? "Vérification de ton paiement en cours"
                      : "Aucune commande confirmée pour cette session"}
                  </h1>
                  <p className="text-base leading-relaxed text-[#1C1A17]/80">
                    {sale
                      ? "Si tu viens de valider ton règlement par Mobile Money ou carte bancaire, la confirmation prend parfois quelques secondes à arriver. Dès validation, Chariow t’enverra automatiquement ton accès par email."
                      : "Tu n’as pas finalisé de commande sur cette session. Si tu souhaites découvrir le guide, tu peux y accéder ci-dessous."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {sale ? (
                    <RefreshStatusButton />
                  ) : (
                    <Link
                      href="/offre-guide"
                      className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1C1A17] px-8 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]"
                    >
                      Découvrir Parle, Ose, Impact →
                    </Link>
                  )}
                </div>
              </section>
            </Reveal>
          )}

          {/* Prochaines étapes claires */}
          <Reveal delay={0.1}>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1C1A17]">
                Tes prochaines étapes
              </h2>
              <div className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-sm">
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    01
                  </span>
                  <p className="leading-relaxed text-[#1C1A17]/85">
                    Ouvre l’email envoyé par <strong>Chariow</strong> contenant
                    ton lien de téléchargement personnel.
                  </p>
                </div>
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    02
                  </span>
                  <p className="leading-relaxed text-[#1C1A17]/85">
                    Si tu ne le vois pas sous deux minutes, vérifie le dossier{" "}
                    <em>Courriers indésirables</em> ou <em>Promotions</em>.
                  </p>
                </div>
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    03
                  </span>
                  <p className="leading-relaxed text-[#1C1A17]/85">
                    En cas de souci d’accès, écris-nous via{" "}
                    <Link
                      href="/confidentialite"
                      className="underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]"
                    >
                      notre page d’assistance et confidentialité
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </section>
          </Reveal>

          {/* Invitation volontaire canal WhatsApp */}
          <Reveal delay={0.15}>
            <section className="space-y-5 rounded-2xl border border-[#D8CFC0] bg-[#1C1A17] p-7 text-[#F3EFE6] sm:p-9">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D9805F]">
                Invitation facultative
              </p>
              <h2 className="font-serif text-2xl leading-snug sm:text-[1.75rem]">
                Rejoindre le canal WhatsApp Bloom
              </h2>
              <p className="text-sm leading-relaxed text-[#F3EFE6]/75">
                Un espace de diffusion calme (1 à 2 messages par semaine) pour
                recevoir des conseils pratiques, des pistes d’exercices et les
                nouveautés Bloom. Tu restes libre de quitter le canal à tout
                moment.
              </p>
              {whatsappChannelUrl ? (
                <a
                  href={whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[50px] items-center justify-center gap-3 rounded-full bg-[#D9805F] px-8 py-3 text-sm font-medium text-[#1C1A17] transition-all hover:-translate-y-0.5 hover:bg-[#F3EFE6]"
                >
                  <span>Rejoindre volontairement le canal</span>
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                <p className="text-xs italic text-[#F3EFE6]/55">
                  Le lien du canal WhatsApp sera disponible ici dès son
                  activation.
                </p>
              )}
            </section>
          </Reveal>

          {/* Note d'expérience */}
          <section className="border-t border-[#D8CFC0] pt-6 text-xs leading-relaxed text-[#1C1A17]/60">
            <p>
              Après avoir parcouru les premiers chapitres, ton retour sincère
              nous aide à améliorer nos prochaines ressources — tu pourras nous
              le partager à la suite de l’email de suivi.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
