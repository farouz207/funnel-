import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { ProductPresentation } from "@/components/catalog/product-presentation";
import { CatalogTestOrderButton } from "@/components/funnel/personalized-result-actions";
import { CatalogCheckoutLauncher } from "@/components/offers/catalog-checkout-launcher";
import { areTestOrdersEnabled, isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";
import { formatOfferPrice } from "@/lib/bloom/offers";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Valider ta première commande Bloom",
  description: "Vérifie le produit et son tarif avant de passer au paiement Chariow.",
  robots: { index: false, follow: false },
};

export default async function PrimaryCheckoutPage() {
  const personalization = await getPersonalizationForCurrentSession();
  const entry = personalization ? getCatalogProduct(personalization.decision.primary_product_id) : null;
  const mapping = entry ? getNeedProductMapping(entry.needId) : null;
  const fetchedProduct = entry ? await getChariowProduct(entry.id) : null;
  const product = fetchedProduct && entry
    && fetchedProduct.id === entry.id
    && fetchedProduct.name === mapping?.officialProductName
    && fetchedProduct.status === "published"
    && hasVerifiedOneTimePrice(fetchedProduct)
    ? fetchedProduct
    : null;
  const coverUrl = product && entry ? getExactProductCoverUrl(entry.id, product) : null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[920px] px-5 py-6 sm:px-10 sm:py-10">
        <BloomHeader stage="confirmation" theme="light" />
        <main className="mx-auto max-w-[760px] py-8 sm:py-12">
          {!personalization || !entry ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Première commande"}</LocalText></p>
              <h1 className="font-serif text-3xl">Ton analyse personnalisée est nécessaire pour préparer cette commande.</h1>
              <Link href="/parcours" className="inline-flex min-h-[46px] items-center rounded-full bg-[#1C1A17] px-6 text-sm text-[#F3EFE6]">Recommencer l’analyse Bloom →</Link>
            </section>
          ) : !product ? (
            <section className="space-y-4 border-l-2 border-[#B84A2E] pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]">Vérification du tarif</p>
              <h1 className="font-serif text-3xl">La ressource recommandée est momentanément indisponible.</h1>
              <p className="text-sm leading-relaxed text-[#1C1A17]/70">Aucun paiement ne sera ouvert tant que Chariow n’a pas confirmé le produit publié et son prix unique.</p>
              <Link href="/parcours/offre" className="inline-flex min-h-[46px] items-center rounded-full border border-[#1C1A17]/25 px-6 text-sm"><LocalText>{"Relire la présentation de l’offre →"}</LocalText></Link>
            </section>
          ) : (
            <>
              <header className="space-y-4 border-b border-[#D8CFC0] pb-7">
                <h1 className="font-serif text-[2.3rem] leading-tight sm:text-4xl">Vérifie ta commande</h1>
                <p className="max-w-2xl text-sm leading-[1.8] text-[#1C1A17]/70">Voici le produit choisi à partir de tes réponses et son tarif vérifié auprès de Chariow. Le paiement se fera sur la page sécurisée de Chariow.</p>
              </header>
              <section className="grid gap-6 border-b border-[#D8CFC0] py-7 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center">
                <div className="mx-auto w-full max-w-[150px]"><ProductPresentation productId={entry.id} productName={product.name} src={coverUrl} priority /></div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"Commande principale"}</LocalText></p>
                  <h2 className="font-serif text-2xl leading-tight sm:text-3xl">{product.name}</h2>
                  <p className="text-lg font-medium">{formatOfferPrice({ priceValue: product.priceValue, currency: product.currency, fallbackFormatted: product.priceFormatted ?? "Prix vérifié auprès de Chariow" })}</p>
                  <p className="text-xs leading-relaxed text-[#1C1A17]/55"><LocalText>{"Achat unique. Aucun autre produit n’est ajouté à cette commande."}</LocalText></p>
                </div>
              </section>
              <section id="checkout-actions" className="scroll-mt-6 space-y-5 py-7">
                {isRealPaymentsEnabled()
                  ? <CatalogCheckoutLauncher orderType="primary" allowDecline={false} ctaLabel={`Payer ${product.name} avec Chariow`} />
                  : areTestOrdersEnabled()
                    ? <CatalogTestOrderButton productId={entry.id} testOrdersEnabled label={`Confirmer ${product.name} en mode test`} />
                    : <p className="text-sm leading-relaxed text-[#B84A2E]">Le paiement réel et la commande de test sont désactivés pour cette session.</p>}
                <Link href="/parcours/offre" className="inline-flex min-h-[42px] items-center text-sm text-[#1C1A17]/60 underline decoration-[#D8CFC0] underline-offset-4">Relire la présentation de {product.name}</Link>
              </section>
              <FloatingAction targetId="checkout-actions" href="#checkout-actions" label="Voir les options de paiement" />
              <div className="h-20" aria-hidden="true" />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
