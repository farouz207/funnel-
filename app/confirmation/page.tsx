import type { Metadata } from "next";
import Link from "next/link";
import { OFFERS_CONFIG } from "@/lib/bloom/offers";
import {
  getSessionContactProfile,
  getVerifiedPaidOrders,
  verifyAndSyncChariowSale,
} from "@/lib/bloom/orders";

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

  const whatsappChannelUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() || null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[740px] px-6 py-12 sm:px-10 sm:py-16">
        <header className="flex items-center justify-between border-b border-[#D8CFC0] pb-5">
          <span className="text-xs font-medium uppercase tracking-[0.22em] text-[#1C1A17]/65">
            Bloom
          </span>
          <Link
            href="/parcours"
            className="text-xs text-[#1C1A17]/65 underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]"
          >
            Retour à l’accueil
          </Link>
        </header>

        <main className="space-y-10 py-10">
          {paidOrders.length > 0 ? (
            <>
              <div className="space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
                  Accès confirmé
                </p>
                <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17] sm:text-[2.5rem]">
                  Merci{profile?.firstName ? `, ${profile.firstName}` : ""}.
                  Voici le récapitulatif de tes accès.
                </h1>
                <p className="text-base leading-relaxed text-[#1C1A17]/75">
                  Tes produits confirmés sont listés ci-dessous. Chariow t’a
                  également transmis ton email de confirmation contenant tes
                  liens de téléchargement.
                </p>
              </div>

              <section className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0]">
                {paidOrders.map((order) => {
                  const offer = OFFERS_CONFIG[order.productCode];
                  return (
                    <div
                      key={order.id}
                      className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-serif text-xl text-[#1C1A17]">
                          {offer.title}
                        </p>
                        <p className="text-xs text-[#1C1A17]/60">
                          Référence commande : {order.externalOrderId}
                        </p>
                      </div>
                      <span className="inline-flex w-fit items-center border border-[#B84A2E]/40 bg-[#B84A2E]/[0.06] px-3 py-1 text-xs font-medium text-[#B84A2E]">
                        Paiement confirmé
                      </span>
                    </div>
                  );
                })}
              </section>
            </>
          ) : (
            <div className="space-y-4 border-l-2 border-[#B84A2E] pl-6">
              <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17]">
                Vérification de ta commande
              </h1>
              <p className="text-base leading-relaxed text-[#1C1A17]/80">
                Nous n’avons pas encore reçu la confirmation définitive d’un
                paiement validé pour cette session. Si tu viens d’effectuer un
                règlement sur Chariow, ton lien de téléchargement arrivera
                directement par email dès validation par l’opérateur.
              </p>
            </div>
          )}

          {/* Comment récupérer & assistance */}
          <section className="space-y-3 border-b border-[#D8CFC0] pb-8 text-sm leading-relaxed text-[#1C1A17]/80">
            <h2 className="font-serif text-xl text-[#1C1A17]">
              Comment récupérer tes ressources
            </h2>
            <p>
              Vérifie ta boîte de réception (et éventuellement le dossier
              courriers indésirables) pour retrouver l’email officiel envoyé par
              Chariow contenant ton lien d’accès.
            </p>
            <p>
              En cas de souci de réception ou pour toute question sur tes
              données, utilise{" "}
              <Link
                href="/confidentialite"
                className="underline decoration-[#D8CFC0] underline-offset-4 hover:text-[#B84A2E]"
              >
                notre page d’assistance et confidentialité
              </Link>
              .
            </p>
          </section>

          {/* Invitation volontaire canal WhatsApp */}
          <section className="space-y-4 border border-[#D8CFC0] bg-[#1C1A17] p-7 text-[#F3EFE6] sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D9805F]">
              Invitation facultative
            </p>
            <h2 className="font-serif text-2xl leading-snug">
              Rejoindre le canal WhatsApp Bloom
            </h2>
            <p className="text-sm leading-relaxed text-[#F3EFE6]/75">
              Un espace de diffusion calme (1 à 2 messages par semaine) pour
              recevoir des conseils pratiques, des mises à jour des ressources et
              les nouveautés Bloom. Tu restes libre de quitter le canal à tout
              moment.
            </p>
            {whatsappChannelUrl ? (
              <a
                href={whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-3 bg-[#D9805F] px-7 py-3 text-sm font-medium text-[#1C1A17] transition-colors hover:bg-[#F3EFE6]"
              >
                <span>Rejoindre volontairement le canal</span>
                <span aria-hidden="true">→</span>
              </a>
            ) : (
              <p className="text-xs italic text-[#F3EFE6]/55">
                Le lien du canal WhatsApp sera disponible ici dès son activation.
              </p>
            )}
          </section>

          {/* Demande d'avis non conditionnée */}
          <section className="space-y-2 text-xs leading-relaxed text-[#1C1A17]/65">
            <p className="font-medium text-[#1C1A17]">
              Ton retour d’expérience compte
            </p>
            <p>
              Après avoir parcouru les premiers chapitres, n’hésite pas à nous
              partager ton ressenti sincère — positif ou critique — pour nous
              aider à améliorer les prochaines ressources Bloom.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
