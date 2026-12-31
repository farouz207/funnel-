import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { LocaleAlternative } from "@/components/locale-alternative";
import { EnglishJourney } from "@/components/funnel/english-journey";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { ProductCover } from "@/components/catalog/product-cover";
import { ProductPresentation } from "@/components/catalog/product-presentation";
import { UpsellAnalytics } from "@/components/offers/upsell-analytics";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct, getNeed, getPersonalizedOfferButtonLabel } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";
import { getUpsellSalesStory } from "@/lib/bloom/upsell-engine";
import { getOrCreateTestUpsellOffer } from "@/lib/bloom/test-upsells";
import { getOrCreateLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import { getTestOrderChainForCurrentSession, type TestOrderSummary } from "@/lib/bloom/test-orders";
import { getPaidOrderChainForCurrentSession, type VerifiedPaidOrder } from "@/lib/bloom/orders";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Une étape complémentaire pour ton parcours",
  description: "Une proposition unique, expliquée et tarifée clairement, à accepter ou refuser librement.",
  robots: { index: false, follow: false },
};

interface UpsellPageProps {
  searchParams: Promise<{ test_order?: string; order_id?: string }>;
}

function OrderTrail({ orders }: { orders: readonly (TestOrderSummary | VerifiedPaidOrder)[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {orders.map((order, index) => {
        const entry = getCatalogProduct(order.productId);
        return (
          <li key={order.id} className="flex min-w-0 items-center gap-3 border border-[#D8CFC0] bg-[#FAF7F0] p-3.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#B84A2E]/10 font-serif text-sm text-[#B84A2E]">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="block truncate font-serif text-sm">{entry ? getNeed(entry.needId)?.label : order.productId}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default async function UpsellPage({ searchParams }: UpsellPageProps) {
  const { test_order: testOrderId, order_id: realOrderId } = await searchParams;
  const [testChain, realChain, personalization] = await Promise.all([
    testOrderId ? getTestOrderChainForCurrentSession(testOrderId) : Promise.resolve(null),
    realOrderId ? getPaidOrderChainForCurrentSession(realOrderId) : Promise.resolve(null),
    getPersonalizationForCurrentSession(),
  ]);
  const isTest = Boolean(testOrderId);
  const testOrder = testChain?.at(-1) ?? null;
  const realOrder = realChain?.at(-1) ?? null;
  const chain = isTest ? testChain : realChain;
  const rootOrder = chain?.[0] ?? null;
  const parentOrder = isTest ? testOrder : realOrder;
  const rootEntry = rootOrder ? getCatalogProduct(rootOrder.productId) : null;
  const parentEntry = parentOrder ? getCatalogProduct(parentOrder.productId) : null;
  const validEntry = Boolean(
    chain?.length
    && parentOrder
    && rootOrder?.orderType === "primary"
    && rootEntry
    && rootOrder.productId === personalization?.decision.primary_product_id
    && parentOrder.productCode === "catalog"
    && (isTest ? testOrder?.verificationStatus === "verified" : true),
  );

  const offer = validEntry && personalization && parentOrder
    ? isTest && testOrder
      ? await getOrCreateTestUpsellOffer(testOrder, personalization)
      : realOrder
        ? await getOrCreateLiveUpsellOffer(realOrder, personalization)
        : null
    : null;
  const upsellEntry = offer ? getCatalogProduct(offer.productId) : null;
  const upsellNeed = upsellEntry ? getNeed(upsellEntry.needId) : null;
  const upsellMapping = upsellEntry ? getNeedProductMapping(upsellEntry.needId) : null;
  const fetchedProduct = offer ? await getChariowProduct(offer.productId) : null;
  const upsellProduct = fetchedProduct && offer && fetchedProduct.id === offer.productId
    && fetchedProduct.name === upsellMapping?.officialProductName
    && fetchedProduct.status === "published" ? fetchedProduct : null;
  const priceVerified = hasVerifiedOneTimePrice(upsellProduct);
  const coverUrl = upsellProduct && upsellEntry ? getExactProductCoverUrl(upsellEntry.id, upsellProduct) : null;
  const fetchedParentProduct = parentOrder ? await getChariowProduct(parentOrder.productId) : null;
  const parentCoverUrl = parentOrder && fetchedParentProduct?.id === parentOrder.productId
    ? getExactProductCoverUrl(parentOrder.productId, fetchedParentProduct)
    : null;
  const story = rootEntry && upsellEntry
    ? getUpsellSalesStory(rootEntry.id, upsellEntry.id, chain?.map((order) => order.productId) ?? [rootEntry.id])
    : null;
  const finalHref = isTest && parentOrder
    ? `/confirmation?test_order=${encodeURIComponent(parentOrder.id)}`
    : realOrder
      ? `/confirmation?order_id=${encodeURIComponent(realOrder.id)}`
      : "/parcours";
  const checkoutHref = isTest && testOrder
    ? `/parcours/upsell/commande?test_order=${encodeURIComponent(testOrder.id)}`
    : realOrder
      ? `/parcours/upsell/commande?order_id=${encodeURIComponent(realOrder.id)}`
      : finalHref;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[1050px] px-5 pb-24 pt-6 sm:px-10 sm:pt-10">
        <BloomHeader stage="confirmation" theme="light" />
        <main className="mx-auto max-w-[920px] py-8 sm:py-12">
          {validEntry && parentOrder && offer?.decisionStatus === "offered" && <UpsellAnalytics
            parentOrderId={parentOrder.id}
            isTest={isTest}
            productId={offer.productId}
            sequencePosition={offer.sequencePosition}
            copyVersion={offer.copyVersion}
          />}
          {!validEntry || !personalization || !parentOrder || !rootEntry ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"La suite de ton parcours"}</LocalText></p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl"><LocalText>{"Cette étape suit un achat vérifié."}</LocalText></h1>
              <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Aucune offre ne peut être présentée sans une commande confirmée ou une commande de test vérifiée dans cette session.</p>
              <Link href="/parcours" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] hover:bg-[#B84A2E]"><LocalText>{"Reprendre le parcours →"}</LocalText></Link>
            </section>
          ) : offer?.decisionStatus === "accepted" ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"Achat complémentaire déjà confirmé"}</LocalText></p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl"><LocalText>{"Cette proposition a déjà été traitée."}</LocalText></h1>
              <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Ta confirmation personnalisée est disponible. Une actualisation ne créera pas une seconde commande.</p>
              <Link href={isTest && "upsellTestOrderId" in offer && offer.upsellTestOrderId
                ? `/confirmation?test_order=${encodeURIComponent(offer.upsellTestOrderId)}`
                : "externalUpsellSaleId" in offer && offer.externalUpsellSaleId
                  ? `/confirmation?sale=${encodeURIComponent(offer.externalUpsellSaleId)}`
                  : finalHref} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6]">Voir la confirmation personnalisée →</Link>
            </section>
          ) : offer?.decisionStatus === "declined" ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"Parcours terminé"}</LocalText></p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl">Ton choix a été enregistré.</h1>
              <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Aucun achat complémentaire n’a été enregistré pour cette proposition. Le récapitulatif ne montrera que les commandes confirmées.</p>
            </section>
          ) : !offer || !upsellEntry || !upsellNeed || !upsellProduct || !story ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]">Séquence terminée{isTest ? " · mode test" : ""}</p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl">Aucune autre ressource admissible n’est disponible.</h1>
              <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Les produits déjà achetés, déjà proposés ou non publiés sont écartés. Le récapitulatif conserve uniquement les commandes confirmées.</p>
            </section>
          ) : !priceVerified ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"Prix à vérifier"}</LocalText></p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl"><LocalText>{"Le tarif de cette ressource n’est pas vérifiable pour le moment."}</LocalText></h1>
              <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Aucun achat ne sera proposé tant que Chariow ne confirme pas le prix courant et le paiement unique. Tu peux poursuivre sans cette offre.</p>
            </section>
          ) : (
            <LocaleAlternative english={<EnglishJourney mode="offer" needId={upsellEntry.needId} firstName={personalization.firstName} productName={upsellProduct.name} price={upsellProduct.priceFormatted ?? (upsellProduct.priceValue !== null ? String(upsellProduct.priceValue) + " " + (upsellProduct.currency ?? "XOF") : null)} href={checkoutHref} />}>
            <>
              <header className="bloom-scroll-reveal space-y-6 border-b border-[#D8CFC0] pb-8 sm:pb-10">
                <h1 className="max-w-4xl font-serif text-[2.3rem] leading-[1.05] tracking-[-0.025em] sm:text-[3.7rem]">{personalization.firstName ? `${personalization.firstName}, ` : ""}{story.headline}</h1>
                <p className="max-w-3xl text-base leading-relaxed text-[#1C1A17]/76">{story.rationale}</p>
                {chain && chain.length > 0 && <OrderTrail orders={chain} />}
                <p className="text-xs leading-relaxed text-[#1C1A17]/55">{isTest
                  ? "Cette étape est une simulation : elle ne déclenche ni paiement, ni accès produit, ni email de livraison."
                  : "Cette proposition est un achat facultatif et indépendant. Seule la confirmation du paiement de cette commande pourra la faire apparaître dans tes achats."}</p>
              </header>

              <section className="bloom-scroll-reveal grid gap-8 border-b border-[#D8CFC0] py-8 sm:grid-cols-[minmax(0,1fr)_minmax(250px,310px)] sm:items-start sm:gap-12 sm:py-10">
                <div className="space-y-8">
                  <section className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Le nouvel axe"}</LocalText></p>
                    <h2 className="font-serif text-3xl leading-tight sm:text-[2.6rem]">{upsellProduct.name}</h2>
                    <p className="text-sm font-medium">{upsellProduct.priceFormatted ?? (upsellProduct.priceValue !== null ? new Intl.NumberFormat("fr-FR").format(upsellProduct.priceValue) + " " + (upsellProduct.currency ?? "XOF") : "")}</p>
                    <p className="text-sm leading-[1.8] text-[#1C1A17]/72">{story.distinction}</p>
                  </section>
                  <section className="space-y-3 border-t border-[#D8CFC0] pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]">Ce que cette ressource aborde</p>
                    <ul className="grid gap-2 text-sm leading-[1.7] text-[#1C1A17]/76 sm:grid-cols-2">
                      {story.themes.map((theme) => <li key={theme} className="border-l border-[#B84A2E]/50 pl-3">{theme}</li>)}
                    </ul>
                  </section>
                  <section className="space-y-3 border-t border-[#D8CFC0] pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Des pistes de travail"}</LocalText></p>
                    <ul className="space-y-3 text-sm leading-[1.75] text-[#1C1A17]/78">
                      {story.benefits.map((benefit, index) => <li key={benefit} className="flex gap-3"><span className="font-serif text-lg text-[#B84A2E]">0{index + 1}</span><span>{benefit}</span></li>)}
                    </ul>
                  </section>

                </div>

                <aside className="mx-auto w-full max-w-[310px] sm:mx-0">
                  <ProductPresentation productId={upsellEntry.id} productName={upsellProduct.name} src={coverUrl} priority />
                  <div className="mt-5 space-y-3 border-t border-[#D8CFC0] pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]">Dans la continuité de</p>
                    {parentEntry && parentOrder && <div className="flex items-center gap-3">
                      <div className="w-14 shrink-0"><ProductCover productId={parentEntry.id} productName={fetchedParentProduct?.id === parentOrder.productId ? fetchedParentProduct.name : parentOrder.productId} src={parentCoverUrl} /></div>
                      <p className="font-serif text-sm leading-snug">{parentEntry ? getNeed(parentEntry.needId)?.label : "Ton achat précédent"}</p>
                    </div>}
                  </div>
                </aside>
              </section>

              <p className="py-5 text-sm text-[#1C1A17]/70"><LocalText>{"Offre facultative, facturée séparément."}</LocalText></p>

              <section id="upsell-offer-action" className="bloom-scroll-reveal grid gap-6 py-8 sm:grid-cols-[1fr_auto] sm:items-end sm:py-10">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Une prochaine étape, si tu la choisis"}</LocalText></p>

                </div>
                <Link href={checkoutHref} className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto">{getPersonalizedOfferButtonLabel(upsellEntry.needId)} →</Link>
              </section>
              <FloatingAction targetId="upsell-offer-action" href={checkoutHref} label={getPersonalizedOfferButtonLabel(upsellEntry.needId)} />
            </>
            </LocaleAlternative>
          )}
        </main>
      </div>
    </div>
  );
}
