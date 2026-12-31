import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { ProductPresentation } from "@/components/catalog/product-presentation";
import { UpsellDecisionButtons } from "@/components/funnel/upsell-decision-buttons";
import { CatalogCheckoutLauncher } from "@/components/offers/catalog-checkout-launcher";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";
import { getOrCreateTestUpsellOffer } from "@/lib/bloom/test-upsells";
import { getOrCreateLiveUpsellOffer } from "@/lib/bloom/live-upsells";
import { getTestOrderChainForCurrentSession } from "@/lib/bloom/test-orders";
import { getPaidOrderChainForCurrentSession } from "@/lib/bloom/orders";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";
import { formatOfferPrice } from "@/lib/bloom/offers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Valider une commande Bloom",
  description: "Vérifie le produit et son tarif avant de continuer vers le paiement ou la commande simulée.",
  robots: { index: false, follow: false },
};

interface UpsellCheckoutPageProps {
  searchParams: Promise<{ test_order?: string; order_id?: string }>;
}

export default async function UpsellCheckoutPage({ searchParams }: UpsellCheckoutPageProps) {
  const { test_order: testOrderId, order_id: realOrderId } = await searchParams;
  const [testChain, realChain, personalization] = await Promise.all([
    testOrderId ? getTestOrderChainForCurrentSession(testOrderId) : Promise.resolve(null),
    realOrderId ? getPaidOrderChainForCurrentSession(realOrderId) : Promise.resolve(null),
    getPersonalizationForCurrentSession(),
  ]);
  const isTest = Boolean(testOrderId);
  const chain = isTest ? testChain : realChain;
  const currentTestOrder = testChain?.at(-1) ?? null;
  const currentPaidOrder = realChain?.at(-1) ?? null;
  const parentOrder = isTest ? currentTestOrder : currentPaidOrder;
  const rootOrder = chain?.[0] ?? null;
  const validParent = Boolean(
    parentOrder
    && chain?.length
    && rootOrder?.orderType === "primary"
    && rootOrder.productId === personalization?.decision.primary_product_id
    && parentOrder.productCode === "catalog"
    && (!isTest || currentTestOrder?.verificationStatus === "verified"),
  );
  const offer = validParent && parentOrder && personalization
    ? isTest && currentTestOrder
      ? await getOrCreateTestUpsellOffer(currentTestOrder, personalization)
      : currentPaidOrder
        ? await getOrCreateLiveUpsellOffer(currentPaidOrder, personalization)
        : null
    : null;
  const entry = offer ? getCatalogProduct(offer.productId) : null;
  const mapping = entry ? getNeedProductMapping(entry.needId) : null;
  const fetchedProduct = offer ? await getChariowProduct(offer.productId) : null;
  const product = fetchedProduct && offer
    && fetchedProduct.id === offer.productId
    && fetchedProduct.name === mapping?.officialProductName
    && fetchedProduct.status === "published"
    && hasVerifiedOneTimePrice(fetchedProduct)
    ? fetchedProduct
    : null;
  const coverUrl = product && entry ? getExactProductCoverUrl(entry.id, product) : null;
  const currentHref = isTest && parentOrder
    ? `/parcours/upsell?test_order=${encodeURIComponent(parentOrder.id)}`
    : currentPaidOrder
      ? `/parcours/upsell?order_id=${encodeURIComponent(currentPaidOrder.id)}`
      : "/parcours";
  const confirmationHref = isTest && parentOrder
    ? `/confirmation?test_order=${encodeURIComponent(parentOrder.id)}`
    : currentPaidOrder
      ? `/confirmation?order_id=${encodeURIComponent(currentPaidOrder.id)}`
      : "/parcours";

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[920px] px-5 py-6 sm:px-10 sm:py-10">
        <BloomHeader stage="confirmation" theme="light" />
        <main className="mx-auto max-w-[760px] py-8 sm:py-12">
          {!validParent || !personalization || !parentOrder ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]">Commande</p>
              <h1 className="font-serif text-3xl"><LocalText>{"Cette étape suit une commande vérifiée."}</LocalText></h1>
              <p className="text-sm leading-relaxed text-[#1C1A17]/70">Reviens au parcours associé à ta session pour vérifier cette proposition.</p>
              <Link href="/parcours" className="inline-flex min-h-[46px] items-center rounded-full bg-[#1C1A17] px-6 text-sm text-[#F3EFE6]"><LocalText>{"Reprendre le parcours →"}</LocalText></Link>
            </section>
          ) : offer?.decisionStatus === "accepted" ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]">Déjà confirmé</p>
              <h1 className="font-serif text-3xl"><LocalText>{"Cette commande a déjà été enregistrée."}</LocalText></h1>
              <Link href={isTest && "upsellTestOrderId" in offer && offer.upsellTestOrderId
                ? `/confirmation?test_order=${encodeURIComponent(offer.upsellTestOrderId)}`
                : "externalUpsellSaleId" in offer && offer.externalUpsellSaleId
                  ? `/confirmation?sale=${encodeURIComponent(offer.externalUpsellSaleId)}`
                  : confirmationHref} className="inline-flex min-h-[46px] items-center rounded-full bg-[#1C1A17] px-6 text-sm text-[#F3EFE6]"><LocalText>{"Voir la confirmation →"}</LocalText></Link>
            </section>
          ) : offer?.decisionStatus === "declined" || offer?.decisionStatus === "unavailable" || !offer ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]">Commande indisponible</p>
              <h1 className="font-serif text-3xl"><LocalText>{"Cette proposition ne peut pas être commandée."}</LocalText></h1>
              <p className="text-sm leading-relaxed text-[#1C1A17]/70">Aucun paiement ne sera lancé depuis cette page.</p>
            </section>
          ) : !product || !entry ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Vérification requise"}</LocalText></p>
              <h1 className="font-serif text-3xl">Le produit ou son tarif ne peut pas être vérifié actuellement.</h1>
              <p className="text-sm leading-relaxed text-[#1C1A17]/70">La commande reste fermée tant que Chariow ne confirme pas le produit publié et son prix courant.</p>
              <Link href={currentHref} className="inline-flex min-h-[46px] items-center rounded-full border border-[#1C1A17]/25 px-6 text-sm"><LocalText>{"Retour à la présentation →"}</LocalText></Link>
            </section>
          ) : (
            <>
              <header className="space-y-4 border-b border-[#D8CFC0] pb-7">
                <h1 className="font-serif text-[2.3rem] leading-tight sm:text-4xl">Vérifie ta commande</h1>
                <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Tu peux revoir le produit et son prix avant de continuer. Cette commande reste distincte de tes achats précédents.</p>
              </header>
              <section className="grid gap-6 border-b border-[#D8CFC0] py-7 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center">
                <div className="mx-auto w-full max-w-[150px]"><ProductPresentation productId={entry.id} productName={product.name} src={coverUrl} priority /></div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]">Cette commande</p>
                  <h2 className="font-serif text-2xl leading-tight sm:text-3xl">{product.name}</h2>
                  <p className="text-lg font-medium">{formatOfferPrice({ priceValue: product.priceValue, currency: product.currency, fallbackFormatted: product.priceFormatted ?? "Prix vérifié auprès de Chariow" })}</p>
                  <p className="text-xs leading-relaxed text-[#1C1A17]/55"><LocalText>{"Achat unique. Le tarif exact sera confirmé par Chariow avant tout paiement."}</LocalText></p>
                </div>
              </section>
              <section id="checkout-actions" className="scroll-mt-6 space-y-5 py-7">
                {isTest && currentTestOrder
                  ? <UpsellDecisionButtons
                    parentTestOrderId={currentTestOrder.id}
                    productName={product.name}
                    productId={offer.productId}
                    sequencePosition={offer.sequencePosition}
                    copyVersion={offer.copyVersion}
                    ctaLabel={`Valider ${product.name} en mode test`}
                  />
                  : currentPaidOrder
                    ? <CatalogCheckoutLauncher
                      orderType="upsell"
                      parentOrderId={currentPaidOrder.id}
                      allowDecline
                      ctaLabel={`Payer ${product.name} avec Chariow`}
                      analytics={{ productId: offer.productId, sequencePosition: offer.sequencePosition, copyVersion: offer.copyVersion }}
                    />
                    : null}
                <Link href={currentHref} className="inline-flex min-h-[42px] items-center text-sm text-[#1C1A17]/60 underline decoration-[#D8CFC0] underline-offset-4">Relire la présentation de {product.name}</Link>
              </section>
              <FloatingAction targetId="checkout-actions" href="#checkout-actions" label="Voir les options de commande" />
              <div className="h-20" aria-hidden="true" />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
