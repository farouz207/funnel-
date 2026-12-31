import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { LocaleAlternative } from "@/components/locale-alternative";
import { EnglishJourney } from "@/components/funnel/english-journey";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { ProductPresentation } from "@/components/catalog/product-presentation";
import { areTestOrdersEnabled, isRealPaymentsEnabled } from "@/lib/bloom/commerce-mode";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct, getNeed, getPersonalizedOfferButtonLabel } from "@/lib/bloom/product-catalog";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";
import { PRIMARY_SALES_COPY } from "@/lib/bloom/sales-copy";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Une première offre, choisie pour toi",
  description: "Découvre la ressource liée à ton parcours Bloom.",
  robots: { index: false, follow: false },
};

function priceLabel(product: { priceFormatted: string | null; priceValue: number | null; currency: string | null }) {
  if (product.priceFormatted) return product.priceFormatted;
  if (product.priceValue === null) return "Prix indisponible";
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: product.currency || "XOF", maximumFractionDigits: 0 }).format(product.priceValue);
  } catch {
    return `${new Intl.NumberFormat("fr-FR").format(product.priceValue)} ${product.currency || "XOF"}`;
  }
}

export default async function PrimaryOfferPage() {
  const personalization = await getPersonalizationForCurrentSession();
  const entry = personalization ? getCatalogProduct(personalization.decision.primary_product_id) : null;
  const need = personalization ? getNeed(personalization.decision.primary_need) : null;
  const productMapping = personalization ? getNeedProductMapping(personalization.decision.primary_need) : null;
  const fetched = entry ? await getChariowProduct(entry.id) : null;
  const product = fetched && entry && productMapping?.productId === entry.id && fetched.id === entry.id && fetched.name === productMapping.officialProductName && fetched.status === "published" ? fetched : null;
  const priceVerified = hasVerifiedOneTimePrice(product);
  const coverUrl = entry && product ? getExactProductCoverUrl(entry.id, product) : null;
  const salesCopy = entry ? PRIMARY_SALES_COPY[entry.id] : null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[1040px] px-5 pb-24 pt-6 sm:px-10 sm:pt-10">
        <BloomHeader stage="parcours" theme="light" rightAction={{ href: "/parcours/resultat", label: "Retour à ton analyse" }} />
        <main className="mx-auto max-w-[900px] py-8 sm:py-12">
          {!personalization || !entry || !need ? (
            <section className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"Première offre"}</LocalText></p>
              <h1 className="font-serif text-3xl leading-tight sm:text-4xl"><LocalText>{"Ton analyse doit être enregistrée avant cette étape."}</LocalText></h1>
              <Link href="/parcours" className="inline-flex min-h-[48px] items-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6]"><LocalText>{"Reprendre le parcours →"}</LocalText></Link>
            </section>
          ) : (
            <LocaleAlternative english={<EnglishJourney mode="offer" needId={entry.needId} firstName={personalization.firstName} productName={product?.name} price={priceVerified ? priceLabel(product) : null} href={product && priceVerified && (isRealPaymentsEnabled() || areTestOrdersEnabled()) ? "/parcours/offre/commande" : null} />}>
            <>
              <header className="bloom-scroll-reveal mb-9 grid gap-8 border-b border-[#D8CFC0] pb-9 sm:grid-cols-[minmax(0,1fr)_minmax(230px,300px)] sm:items-center sm:gap-12 sm:pb-12">
                <div className="space-y-5">
                  <h1 className="font-serif text-[2.35rem] leading-[1.04] tracking-[-0.025em] sm:text-[3.65rem]">
                    {personalization.firstName ? `${personalization.firstName}, voici` : "Voici"} une ressource pour avancer sur {need.label.toLowerCase()}.
                  </h1>
                  <p className="max-w-2xl text-base leading-[1.8] text-[#1C1A17]/75">Tes réponses font ressortir une envie de {personalization.decision.desired_outcome.toLowerCase()}. Cette page présente une seule offre, reliée à ce point de départ.</p>

                </div>
                <div className="mx-auto w-full max-w-[300px] sm:mx-0">
                  <ProductPresentation productId={entry.id} productName={product?.name ?? entry.id} src={coverUrl} priority />
                </div>
              </header>

              <section className="bloom-scroll-reveal grid gap-10 py-2 sm:grid-cols-[0.85fr_1.15fr] sm:gap-14">
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"La ressource"}</LocalText></p>
                  <h2 className="font-serif text-3xl leading-tight sm:text-[2.5rem]">{product?.name ?? "Produit momentanément indisponible"}</h2>
                  {priceVerified ? <p className="text-sm font-medium text-[#1C1A17]/65">{priceLabel(product)}</p> : <p className="text-sm text-[#B84A2E]"><LocalText>{"Prix momentanément indisponible à la vérification Chariow"}</LocalText></p>}
                  <p className="text-sm leading-[1.8] text-[#1C1A17]/72">{salesCopy?.framing}</p>
                </div>
                <div className="space-y-8 border-t border-[#D8CFC0] pt-6 sm:border-t-0 sm:border-l sm:pl-10 sm:pt-0">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Ce que tu peux y travailler"}</LocalText></p>
                    <ul className="space-y-3 text-sm leading-[1.75] text-[#1C1A17]/78">
                      {salesCopy?.benefits.map((item, index) => <li key={item} className="flex gap-3"><span className="font-serif text-lg text-[#B84A2E]">0{index + 1}</span><span>{item}</span></li>)}
                    </ul>
                  </div>
                  <div className="space-y-3 border-t border-[#D8CFC0] pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"Pourquoi cette piste"}</LocalText></p>
                    <details><summary className="cursor-pointer text-sm text-[#A94028]"><LocalText>{"Pourquoi cette piste ?"}</LocalText></summary><p className="mt-3 text-sm leading-[1.8] text-[#1C1A17]/75">{personalization.decision.recommendation_reason}</p></details>
                  </div>
                </div>
              </section>

              <section id="primary-offer-action" className="bloom-scroll-reveal mt-10 grid gap-6 border-y border-[#D8CFC0] py-7 sm:grid-cols-[1fr_auto] sm:items-center sm:py-8">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B84A2E]"><LocalText>{"À toi de décider"}</LocalText></p>
                  <p className="max-w-2xl text-sm leading-[1.75] text-[#1C1A17]/70">Prends le temps de lire la description et le prix. La ressource est indépendante de tout accompagnement professionnel, et tu peux poursuivre ton parcours sans l’acheter.</p>
                </div>
                {product && priceVerified ? <div className="sm:min-w-[280px]">{isRealPaymentsEnabled()
                  ? <Link href="/parcours/offre/commande" className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto">{getPersonalizedOfferButtonLabel(entry.needId)} <span aria-hidden="true">→</span></Link>
                  : areTestOrdersEnabled()
                    ? <Link href="/parcours/offre/commande" className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto">{getPersonalizedOfferButtonLabel(entry.needId)} <span aria-hidden="true">→</span></Link>
                    : <p className="text-sm text-[#B84A2E]"><LocalText>{"Le paiement est fermé et le mode test est désactivé."}</LocalText></p>}</div> : <p className="text-sm text-[#B84A2E]">{product ? "Aucun achat ne sera ouvert tant que Chariow ne confirme pas le tarif courant." : "Le produit n’est pas publié ou n’a pas pu être vérifié."}</p>}
              </section>
              {product && priceVerified && (isRealPaymentsEnabled() || areTestOrdersEnabled()) && <FloatingAction targetId="primary-offer-action" href="/parcours/offre/commande" label={getPersonalizedOfferButtonLabel(entry.needId)} />}
            </>
            </LocaleAlternative>
          )}
        </main>
      </div>
    </div>
  );
}
