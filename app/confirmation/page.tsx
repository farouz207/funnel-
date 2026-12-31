import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { FloatingAction } from "@/components/ui/floating-action";
import { RefreshStatusButton } from "@/components/offers/refresh-status-button";
import { BloomHeader } from "@/components/ui/bloom-header";
import { Reveal } from "@/components/ui/reveal";
import { ProductCover } from "@/components/catalog/product-cover";
import { CatalogPurchaseConfirmation, type CatalogReceiptItem } from "@/components/offers/catalog-purchase-confirmation";
import { isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getExactProductCoverUrl, PRODUCT_COVER_REGISTRY } from "@/lib/bloom/product-assets";
import { getTestOrderChainForCurrentSession } from "@/lib/bloom/test-orders";
import { getOrCreateTestUpsellOffer } from "@/lib/bloom/test-upsells";
import {
  formatOfferPrice,
  getChariowProductId,
  OFFERS_CONFIG,
} from "@/lib/bloom/offers";
import { getCatalogProduct, getPersonalizedOfferButtonLabel } from "@/lib/bloom/product-catalog";
import { getPrimaryThankYouCopy, getUpsellThankYouCopy } from "@/lib/bloom/thank-you-copy";
import { PRIMARY_SALES_COPY } from "@/lib/bloom/sales-copy";
import { getUpsellSalesStory } from "@/lib/bloom/upsell-engine";
import { getOrCreateLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import {
  getSessionContactProfile,
  getPaidOrderChainForCurrentSession,
  getPaidOrderForCurrentSession,
  getVerifiedPaidOrders,
  verifyAndSyncChariowSale,
} from "@/lib/bloom/orders";
import { getChariowProduct } from "@/lib/chariow/client";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmation de commande",
  description:
    "Récapitulatif vérifié de tes achats Bloom, accès aux ressources et invitation volontaire au canal WhatsApp.",
  robots: { index: false, follow: false },
};

interface ConfirmationPageProps {
  searchParams: Promise<{ sale?: string; order_id?: string; order_type?: string; test_order?: string; upsell_order?: string; upsell?: string }>;
}

export default async function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  const { sale, order_id, test_order, upsell_order, upsell } = await searchParams;
  const profile = await getSessionContactProfile();

  if (test_order || upsell_order) {
    const currentTestId = upsell_order ?? test_order!;
    const [chain, personalization] = await Promise.all([
      getTestOrderChainForCurrentSession(currentTestId),
      getPersonalizationForCurrentSession(),
    ]);
    const rootOrder = chain?.[0] ?? null;
    const currentOrder = chain?.at(-1) ?? null;
    const previousOrder = chain && chain.length > 1 ? chain.at(-2) : null;
    const validRoot = Boolean(rootOrder && personalization && rootOrder.productId === personalization.decision.primary_product_id);
    const copy = rootOrder && currentOrder && validRoot
      ? chain!.length === 1
        ? getPrimaryThankYouCopy(currentOrder.productId)
        : previousOrder ? getUpsellThankYouCopy(rootOrder.productId, previousOrder.productId, currentOrder.productId) : null
      : null;
    const purchaseBenefits: readonly string[] = currentOrder
      ? chain?.length === 1
        ? PRIMARY_SALES_COPY[currentOrder.productId]?.benefits ?? []
        : rootOrder ? getUpsellSalesStory(rootOrder.productId, currentOrder.productId, chain?.slice(0, -1).map((item) => item.productId) ?? [])?.benefits ?? [] : []
      : [];
    const isDeclined = upsell === "declined";
    const offer = currentOrder && personalization && validRoot && !isDeclined
      ? await getOrCreateTestUpsellOffer(currentOrder, personalization)
      : null;
    const nextStory = offer?.decisionStatus === "offered" && rootOrder && chain
      ? getUpsellSalesStory(rootOrder.productId, offer.productId, chain.map((item) => item.productId))
      : null;
    const nextEntry = offer ? getCatalogProduct(offer.productId) : null;
    const receiptItems: CatalogReceiptItem[] = await Promise.all((chain ?? []).map(async (item, index) => {
      return {
        orderId: item.id,
        productId: item.productId,
        productName: item.productName,
        transactionId: item.id,
        amountLabel: item.quotedAmount === null ? "Montant non payé · simulation" : formatOfferPrice({ priceValue: item.quotedAmount, currency: item.currency, fallbackFormatted: "Montant non payé · simulation" }),
        kindLabel: index === 0 ? "Commande principale" : `Commande complémentaire · étape ${item.upsellPosition ?? index}`,
        statusLabel: "Vérifiée · non payée",
      };
    }));
    const nextStepHref = offer?.decisionStatus === "offered" && currentOrder
      ? `/parcours/upsell?test_order=${encodeURIComponent(currentOrder.id)}`
      : null;
    return <CatalogPurchaseConfirmation
      firstName={personalization?.firstName}
      headline={validRoot ? copy?.headline ?? "Commande de test vérifiée" : "Commande de test non confirmée"}
      message={validRoot ? copy?.message ?? "Cette simulation a été vérifiée pour cette session." : "Cette référence n’est pas une preuve d’achat. Aucune commande ne peut être confirmée pour cette session."}
      nextStepText={copy?.nextStep ?? "Cette simulation reste non payée."}
      items={receiptItems}
      purchaseBenefits={validRoot && !isDeclined ? purchaseBenefits : []}
      nextOfferPreview={nextStory && nextEntry && offer?.decisionStatus === "offered" ? {
        buttonLabel: getPersonalizedOfferButtonLabel(nextEntry.needId),
        rationale: nextStory.headline,
        href: `/parcours/upsell?test_order=${encodeURIComponent(currentOrder!.id)}`,
      } : null}
      showReceipt={isDeclined || !offer || offer.decisionStatus !== "offered"}
      testMode
      declined={isDeclined}
      nextStepHref={nextStepHref}
    />;
  }

  const paymentsEnabled = isRealPaymentsEnabled();
  const syncedSale = await (sale && paymentsEnabled
      ? verifyAndSyncChariowSale(sale)
      : Promise.resolve({ contactId: null, paidProductCode: null, productId: null, orderType: null, orderId: null, saleStatus: null }));

  const effectiveContactId = profile?.contactId || syncedSale.contactId;
  const allPaidOrders = effectiveContactId
    ? await getVerifiedPaidOrders(effectiveContactId)
    : [];
  const syncedOrder = syncedSale.orderId ? allPaidOrders.find((order) => order.id === syncedSale.orderId) : null;
  const relatedPaidOrders = !syncedOrder
    ? allPaidOrders
    : syncedOrder.orderType === "upsell"
      ? allPaidOrders.filter((order) => order.id === syncedOrder.id || order.id === syncedOrder.parentOrderId)
      : upsell === "declined"
        ? allPaidOrders.filter((order) => order.id === syncedOrder.id)
        : allPaidOrders.filter((order) => order.id === syncedOrder.id || order.parentOrderId === syncedOrder.id);
  const paidOrders = sale && paymentsEnabled ? relatedPaidOrders : sale ? [] : allPaidOrders;

  const productVisuals = new Map<string, { name: string; coverUrl: string | null }>();
  await Promise.all(paidOrders.map(async (order) => {
    const configuredProductId = order.productCode === "catalog" ? order.productId : getChariowProductId(order.productCode);
    const product = configuredProductId ? await getChariowProduct(configuredProductId) : null;
    const exactCover = configuredProductId && product?.id === configuredProductId
      ? getExactProductCoverUrl(configuredProductId, product)
      : null;
    const fallbackName = order.productCode === "catalog"
      ? getCatalogProduct(order.productId) ? PRODUCT_COVER_REGISTRY[order.productId as keyof typeof PRODUCT_COVER_REGISTRY]?.productName ?? "Ressource Bloom" : order.productId
      : OFFERS_CONFIG[order.productCode].title;
    productVisuals.set(order.id, {
      name: product?.id === order.productId ? product.name : fallbackName,
      coverUrl: exactCover,
    });
  }));
  const pendingUpsellSale = Boolean(
    sale
    && paymentsEnabled
    && syncedSale.orderType === "upsell"
    && syncedSale.saleStatus !== "completed"
    && syncedSale.saleStatus !== "settled"
  );

  const directOrder = order_id ? await getPaidOrderForCurrentSession(order_id) : null;
  const catalogCurrentOrder = syncedOrder?.productCode === "catalog"
    ? syncedOrder
    : directOrder?.productCode === "catalog" ? directOrder : null;
  const catalogChain = catalogCurrentOrder
    ? await getPaidOrderChainForCurrentSession(catalogCurrentOrder.id)
    : null;
  const catalogRootOrder = catalogChain?.[0] ?? null;
  const currentCatalogOrder = catalogChain?.at(-1) ?? null;
  const previousCatalogOrder = catalogChain && catalogChain.length > 1 ? catalogChain.at(-2) : null;
  if (catalogChain && catalogRootOrder?.productCode === "catalog" && currentCatalogOrder) {
    const isDeclined = upsell === "declined";
    const personalization = await getPersonalizationForCurrentSession();
    const copy = catalogChain.length === 1
      ? getPrimaryThankYouCopy(currentCatalogOrder.productId)
      : previousCatalogOrder
        ? getUpsellThankYouCopy(catalogRootOrder.productId, previousCatalogOrder.productId, currentCatalogOrder.productId)
        : null;
    const purchaseBenefits: readonly string[] = catalogChain.length === 1
      ? PRIMARY_SALES_COPY[currentCatalogOrder.productId]?.benefits ?? []
      : getUpsellSalesStory(
        catalogRootOrder.productId,
        currentCatalogOrder.productId,
        catalogChain.slice(0, -1).map((item) => item.productId),
      )?.benefits ?? [];
    const receiptItems: CatalogReceiptItem[] = await Promise.all(catalogChain.map(async (item, index) => {
      const fallbackName = PRODUCT_COVER_REGISTRY[item.productId as keyof typeof PRODUCT_COVER_REGISTRY]?.productName ?? item.productId;
      return {
        orderId: item.id,
        productId: item.productId,
        productName: fallbackName,
        transactionId: item.externalOrderId,
        amountLabel: formatOfferPrice({ priceValue: item.amountMinor, currency: item.currency, fallbackFormatted: "Prix confirmé" }),
        kindLabel: index === 0 ? "Commande principale" : `Commande complémentaire · étape ${item.upsellPosition ?? index}`,
        statusLabel: "Paiement confirmé",
      };
    }));
    const nextOffer = isRealPaymentsEnabled() && !isDeclined && personalization
      ? await getOrCreateLiveUpsellOffer(currentCatalogOrder, personalization)
      : null;
    const nextStepHref = nextOffer?.decisionStatus === "offered"
      ? `/parcours/upsell?order_id=${encodeURIComponent(currentCatalogOrder.id)}`
      : null;
    const nextStory = nextOffer?.decisionStatus === "offered"
      ? getUpsellSalesStory(catalogRootOrder.productId, nextOffer.productId, catalogChain.map((item) => item.productId))
      : null;
    const nextEntry = nextOffer ? getCatalogProduct(nextOffer.productId) : null;
    return <CatalogPurchaseConfirmation
      firstName={profile?.firstName}
      headline={copy?.headline ?? "Ton achat est confirmé."}
      message={copy?.message ?? "Merci d’avoir choisi cette ressource Bloom. Chariow a confirmé le paiement de cette commande."}
      nextStepText={copy?.nextStep ?? "Retrouve tes informations d’accès dans l’email envoyé par Chariow."}
      items={receiptItems}
      purchaseBenefits={isDeclined ? [] : purchaseBenefits}
      nextOfferPreview={nextStory && nextEntry && nextOffer?.decisionStatus === "offered" && nextStepHref ? {
        buttonLabel: getPersonalizedOfferButtonLabel(nextEntry.needId),
        rationale: nextStory.headline,
        href: nextStepHref,
      } : null}
      showReceipt={isDeclined || !nextOffer || nextOffer.decisionStatus !== "offered"}
      declined={isDeclined}
      nextStepHref={nextStepHref}
    />;
  }

  const whatsappChannelUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() || null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[760px] px-5 py-6 sm:px-10 sm:py-12">
        <BloomHeader stage="confirmation" theme="light" />

        <main className="space-y-10 py-8 sm:space-y-12 sm:py-12">
          {pendingUpsellSale ? (
            <Reveal>
              <section className="space-y-6 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">Commande complémentaire · statut Chariow</p>
                <h1 className="font-serif text-2xl leading-[1.15] sm:text-3xl">
                  {syncedSale.saleStatus === "failed"
                    ? "Le paiement de l’offre complémentaire n’a pas été confirmé."
                    : syncedSale.saleStatus === "abandoned"
                      ? "Le checkout complémentaire a été quitté."
                      : "Le paiement complémentaire est en attente."}
                </h1>
                <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/75">La commande principale reste indépendante. Cette offre additionnelle ne sera ajoutée au récapitulatif qu’après confirmation de son propre paiement par Chariow.</p>
                <RefreshStatusButton />
              </section>
            </Reveal>
          ) : paidOrders.length > 0 ? (
            <Reveal>
              <div className="space-y-8">
                <section className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                    <LocalText>{"Accès confirmé"}</LocalText>
                  </p>
                  <h1 className="font-serif text-[2rem] leading-[1.12] text-[#1C1A17] sm:text-[2.75rem]">
                    Merci{profile?.firstName ? `, ${profile.firstName}` : ""}.
                    Tes accès sont prêts.
                  </h1>
                  <p className="text-[0.95rem] leading-relaxed text-[#1C1A17]/80 sm:text-base">
                    Chariow vient d’envoyer ton email de livraison contenant tes
                    liens de téléchargement.
                  </p>
                </section>

                <section className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0]">
                  {paidOrders.map((order) => {
                    const visual = productVisuals.get(order.id);
                    const formattedAmount = formatOfferPrice({
                      priceValue: order.amountMinor,
                      currency: order.currency,
                      fallbackFormatted: order.productCode === "catalog" ? "Prix vérifié" : OFFERS_CONFIG[order.productCode].defaultPriceFormatted,
                    });

                    return (
                      <div
                        key={order.id}
                        className="grid gap-4 py-5 sm:grid-cols-[72px_1fr_auto] sm:items-center"
                      >
                        <ProductCover productId={order.productId} productName={visual?.name ?? "Ressource Bloom"} src={visual?.coverUrl ?? null} />
                        <div className="min-w-0">
                          <p className="text-xs uppercase tracking-[0.14em] text-[#B84A2E]">{order.orderType === "upsell" ? "Commande complémentaire · upsell" : "Commande principale"}</p>
                          <div className="min-w-0 space-y-1">
                            <p className="font-serif text-xl text-[#1C1A17]">{visual?.name ?? "Ressource Bloom"}</p>
                            <p className="break-all text-xs text-[#1C1A17]/60">Référence : {order.externalOrderId} · {formattedAmount}</p>
                          </div>
                        </div>

                        <span className="inline-flex w-fit items-center rounded-full border border-[#B84A2E]/40 bg-[#B84A2E]/[0.06] px-3.5 py-1 text-xs font-medium text-[#B84A2E]">
                          Paiement confirmé
                        </span>
                      </div>
                    );
                  })}
                </section>
                {syncedOrder?.orderType === "primary" && syncedOrder.productCode === "catalog" && upsell !== "declined" && !paidOrders.some((order) => order.orderType === "upsell") && (
                  <section id="confirmation-next" className="grid gap-4 border-t border-[#D8CFC0] pt-6 sm:grid-cols-[1fr_auto] sm:items-center">
                    <p className="max-w-2xl text-sm leading-[1.75] text-[#1C1A17]/70">Ta commande principale est confirmée. Une offre complémentaire distincte est disponible si tu souhaites poursuivre ce travail sous un autre angle.</p>
                    <FloatingAction targetId="confirmation-next" href={`/parcours/upsell?order_id=${encodeURIComponent(syncedOrder.id)}`} label="Découvrir la ressource complémentaire" />
                    <Link href={`/parcours/upsell?order_id=${encodeURIComponent(syncedOrder.id)}`} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]"><LocalText>{"Découvrir l’offre complémentaire →"}</LocalText></Link>
                  </section>
                )}
                {upsell === "declined" && <p className="text-sm leading-relaxed text-[#1C1A17]/65">L’offre complémentaire a été refusée. Seule la commande principale est affichée ici.</p>}
              </div>
            </Reveal>
          ) : (
            <Reveal>
              <section className="space-y-6 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                    <LocalText>{"En attente de confirmation"}</LocalText>
                  </p>
                  <h1 className="font-serif text-2xl leading-[1.15] text-[#1C1A17] sm:text-3xl">
                    {sale && paymentsEnabled
                      ? "Vérification de ton paiement en cours"
                      : sale
                        ? "Vérification des ventes Chariow désactivée"
                        : "Aucune commande confirmée pour cette session"}
                  </h1>
                  <p className="text-[0.95rem] leading-relaxed text-[#1C1A17]/80 sm:text-base">
                    {sale && paymentsEnabled
                      ? "Si tu viens de régler par Mobile Money ou carte bancaire, la validation prend parfois quelques secondes. Dès confirmation, Chariow t’enverra automatiquement ton accès par email."
                      : sale
                        ? "Le suivi des paiements réels est désactivé dans cette version de l’application. Cette page ne vérifie ni ne confirme cette vente."
                        : "Tu n’as pas de commande confirmée sur cette session. Tu peux tester le parcours commercial sans transaction réelle."}
                  </p>
                </div>

                <div>
                  {sale && paymentsEnabled ? (
                    <RefreshStatusButton />
                  ) : (
                    <Link
                      href="/offre-guide"
                      className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1C1A17] px-8 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]"
                    >
                      <LocalText>{"Découvrir Parle, Ose, Impact →"}</LocalText>
                    </Link>
                  )}
                </div>
              </section>
            </Reveal>
          )}

          {/* Prochaines étapes en liste éditoriale épurée */}
          <Reveal delay={0.1}>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl text-[#1C1A17]">
                <LocalText>{"Pour accéder à ton guide"}</LocalText>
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
                    Si tu ne le vois pas sous deux minutes, regarde dans tes{" "}
                    <em><LocalText>{"Courriers indésirables"}</LocalText></em> ou <em>Promotions</em>.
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
                      notre page d’assistance
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </section>
          </Reveal>

          {/* Invitation volontaire canal WhatsApp */}
          <Reveal delay={0.15}>
            <section className="space-y-4 rounded-2xl border border-[#1C1A17]/15 bg-[#1C1A17] p-6 text-[#F3EFE6] sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9805F]">
                <LocalText>{"Canal WhatsApp Bloom"}</LocalText>
              </p>
              <h2 className="font-serif text-2xl leading-snug">
                Garder le lien en douceur
              </h2>
              <p className="text-sm leading-relaxed text-[#F3EFE6]/75">
                Un espace calme (1 à 2 messages par semaine) pour recevoir des
                pistes pratiques et les nouveautés Bloom. Libre à toi de
                rejoindre ou de quitter le canal quand tu le souhaites.
              </p>
              {whatsappChannelUrl ? (
                <a
                  href={whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full bg-[#D9805F] px-8 py-3 text-sm font-medium text-[#1C1A17] transition-all hover:-translate-y-0.5 hover:bg-[#F3EFE6] sm:w-auto"
                >
                  <span><LocalText>{"Rejoindre le canal WhatsApp"}</LocalText></span>
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                <p className="text-xs italic text-[#F3EFE6]/55">
                  Le lien du canal WhatsApp sera disponible ici prochainement.
                </p>
              )}
            </section>
          </Reveal>

          <section className="border-t border-[#D8CFC0] pt-6 text-xs leading-relaxed text-[#1C1A17]/60">
            <p>
              Après avoir lu les premiers chapitres, n’hésite pas à nous
              partager ton ressenti sincère — cela compte beaucoup pour nous.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
