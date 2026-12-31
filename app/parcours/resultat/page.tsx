import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import Link from "next/link";
import { LocaleAlternative } from "@/components/locale-alternative";
import { EnglishJourney } from "@/components/funnel/english-journey";
import { FloatingAction } from "@/components/ui/floating-action";
import { BloomHeader } from "@/components/ui/bloom-header";
import { ModuleViewTracker } from "@/components/funnel/personalized-result-actions";
import { ProductPresentation } from "@/components/catalog/product-presentation";
import { getEducationalModule } from "@/lib/bloom/educational-modules";
import { getPersonalizationForCurrentSession } from "@/lib/bloom/personalization-storage";
import { getCatalogProduct, getNeed, getPrimaryOfferButtonLabel } from "@/lib/bloom/product-catalog";
import { PRIMARY_SALES_COPY } from "@/lib/bloom/sales-copy";
import { getNeedProductMapping } from "@/lib/bloom/need-product-mapping";
import { getExactProductCoverUrl } from "@/lib/bloom/product-assets";
import { getChariowProduct, hasVerifiedOneTimePrice } from "@/lib/chariow/client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ton parcours personnalisé",
  description: "Un module pédagogique et une recommandation construits à partir de tes réponses.",
  robots: { index: false, follow: false },
};

function formatPrice(product: { priceFormatted: string | null; priceValue: number | null; currency: string | null }) {
  if (product.priceFormatted) return product.priceFormatted;
  if (product.priceValue === null) return "Prix momentanément indisponible";
  const currency = product.currency || "XOF";
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(product.priceValue);
  } catch {
    return `${new Intl.NumberFormat("fr-FR").format(product.priceValue)} ${currency}`;
  }
}

export default async function ResultatPage() {
  const personalization = await getPersonalizationForCurrentSession();
  const need = personalization ? getNeed(personalization.decision.primary_need) : null;
  const educationalModule = personalization ? getEducationalModule(personalization.decision.educational_module_id) : null;
  const catalogEntry = personalization ? getCatalogProduct(personalization.decision.primary_product_id) : null;
  const productMapping = personalization ? getNeedProductMapping(personalization.decision.primary_need) : null;
  const fetchedProduct = catalogEntry ? await getChariowProduct(catalogEntry.id) : null;
  const product = fetchedProduct && fetchedProduct.id === catalogEntry?.id && fetchedProduct.name === productMapping?.officialProductName && fetchedProduct.status === "published" ? fetchedProduct : null;
  const coverUrl = product && catalogEntry ? getExactProductCoverUrl(catalogEntry.id, product) : null;
  const productCopy = catalogEntry ? PRIMARY_SALES_COPY[catalogEntry.id] : null;

  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[900px] px-5 pb-24 pt-6 sm:px-10 sm:pt-10">
        <BloomHeader stage="parcours" theme="light" rightAction={{ href: "/parcours", label: "Recommencer" }} />
        {!personalization || !need || !educationalModule || !catalogEntry ? (
          <main className="mx-auto max-w-[640px] space-y-6 py-14 sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]"><LocalText>{"Parcours personnalisé"}</LocalText></p>
            <h1 className="font-serif text-3xl leading-tight sm:text-4xl"><LocalText>{"Retrouvons tes réponses."}</LocalText></h1>
            <p className="max-w-xl text-base leading-relaxed text-[#1C1A17]/75">Ton parcours n’est pas disponible pour cette session. Reprends les quatre questions pour enregistrer tes réponses et retrouver ton module.</p>
            <Link href="/parcours" className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E]"><LocalText>{"Reprendre le parcours →"}</LocalText></Link>
          </main>
        ) : (
          <LocaleAlternative english={<EnglishJourney mode="result" needId={need.id} firstName={personalization.firstName} productName={product?.name} href={product && hasVerifiedOneTimePrice(product) ? productMapping?.salesPage ?? "/parcours/offre" : null} />}>
          <main className="mx-auto max-w-[760px] py-8 sm:py-12">
            <ModuleViewTracker moduleId={educationalModule.id} />
            <header className="space-y-5 border-b border-[#D8CFC0] pb-8 sm:pb-10">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">Ton point de départ · {need.label}</p>
              <h1 className="max-w-3xl font-serif text-[2.15rem] leading-[1.08] tracking-[-0.02em] sm:text-[3.3rem]">{educationalModule.title}</h1>
              <p className="max-w-2xl text-base leading-[1.75] text-[#1C1A17]/80 sm:text-lg">{personalization.firstName ? `${personalization.firstName}, ` : ""}{personalization.decision.problem_summary} Ton objectif : {personalization.decision.desired_outcome.toLowerCase()}</p>
              <p className="max-w-2xl text-sm leading-[1.75] text-[#1C1A17]/70 sm:text-base">{educationalModule.intro}</p>
                  <p className="text-xs leading-relaxed text-[#1C1A17]/50">Ce contenu pédagogique est proposé en fonction des besoins qui ressortent de tes réponses. Il ne remplace pas un accompagnement professionnel et ne garantit pas un résultat particulier.</p>
            </header>

            <details className="border-b border-[#D8CFC0] py-4">
              <summary className="cursor-pointer text-sm font-medium text-[#A94028]"><LocalText>{"Explorer les conseils et exercices"}</LocalText></summary>
            <article className="divide-y divide-[#D8CFC0]">
              <section className="space-y-3 py-8 sm:py-10">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"Comprendre"}</LocalText></p>
                <h2 className="font-serif text-2xl sm:text-[1.85rem]">Ce qui peut se passer</h2>
                <p className="max-w-3xl text-[0.98rem] leading-[1.8] text-[#1C1A17]/78">{educationalModule.problem}</p>
                <ul className="max-w-3xl space-y-3 pt-2 text-[0.95rem] leading-[1.7] text-[#1C1A17]/75">
                  {educationalModule.mechanisms.map((item) => <li key={item} className="flex gap-3"><span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B84A2E]" /><span>{item}</span></li>)}
                </ul>
              </section>

              <section className="grid gap-8 py-8 sm:grid-cols-[1fr_1fr] sm:py-10">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"À éviter"}</LocalText></p>
                  <h2 className="font-serif text-2xl">Les pièges fréquents</h2>
                  <ul className="space-y-3 text-sm leading-[1.7] text-[#1C1A17]/75">
                    {educationalModule.commonMistakes.map((item) => <li key={item} className="border-l border-[#B84A2E]/50 pl-3">{item}</li>)}
                  </ul>
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"À retenir"}</LocalText></p>
                  <h2 className="font-serif text-2xl">Trois principes</h2>
                  <ol className="space-y-3 text-sm leading-[1.7] text-[#1C1A17]/75">
                    {educationalModule.principles.map((item, index) => <li key={item} className="flex gap-3"><span className="font-serif text-lg text-[#B84A2E]">0{index + 1}</span><span>{item}</span></li>)}
                  </ol>
                </div>
              </section>

              <section className="space-y-4 py-8 sm:py-10">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"À essayer"}</LocalText></p>
                <h2 className="font-serif text-2xl sm:text-[1.85rem]">Des pistes pratiques</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {educationalModule.practicalAdvice.map((item) => <li key={item} className="border border-[#D8CFC0] bg-[#FAF7F0] p-4 text-sm leading-[1.7] text-[#1C1A17]/78">{item}</li>)}
                </ul>
              </section>

              <section className="space-y-4 py-8 sm:py-10">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]">Exercice · {educationalModule.exercise.duration}</p>
                    <h2 className="mt-2 font-serif text-2xl sm:text-[1.85rem]">{educationalModule.exercise.title}</h2>
                  </div>
                  <span className="text-xs text-[#1C1A17]/50"><LocalText>{"Tu peux le faire maintenant"}</LocalText></span>
                </div>
                <ol className="space-y-3 border-l border-[#B84A2E]/40 pl-5 text-sm leading-[1.75] text-[#1C1A17]/78">
                  {educationalModule.exercise.steps.map((item, index) => <li key={item}><span className="mr-2 font-medium text-[#B84A2E]">{index + 1}.</span>{item}</li>)}
                </ol>
              </section>

              <section className="space-y-3 py-8 sm:py-10">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B84A2E]"><LocalText>{"Pour la suite"}</LocalText></p>
                <p className="max-w-3xl font-serif text-xl leading-relaxed sm:text-2xl">{educationalModule.conclusion}</p>
                <p className="max-w-3xl text-sm leading-[1.75] text-[#1C1A17]/70">{educationalModule.productTransition}</p>
              </section>
            </article>
            </details>

            <section className="mt-2 border border-[#D8CFC0] bg-[#FAF7F0] p-5 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#B84A2E]">Une première étape, à ton rythme</p>
              {product ? (
                <div className="mt-5 grid gap-6 sm:grid-cols-[160px_1fr] sm:gap-8">
                  <ProductPresentation productId={catalogEntry.id} productName={product.name} src={coverUrl} />
                  <div className="min-w-0 space-y-5">
                    <div>
                      <h2 className="font-serif text-2xl leading-tight sm:text-[1.85rem]">{product.name}</h2>
                        <p className="mt-2 text-sm font-medium text-[#1C1A17]/70">{hasVerifiedOneTimePrice(product) ? formatPrice(product) : "Prix non vérifiable auprès de Chariow"}</p>
                    </div>
                    {productCopy && <p className="text-sm leading-[1.75] text-[#1C1A17]/75">{productCopy.framing}</p>}
                    <div className="grid gap-5 border-t border-[#D8CFC0] pt-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B84A2E]"><LocalText>{"Thèmes travaillés"}</LocalText></h3>
                        <ul className="space-y-1.5 text-sm leading-relaxed text-[#1C1A17]/75">{catalogEntry.problems.map((item) => <li key={item}>· {item}</li>)}</ul>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B84A2E]">Ce que ce parcours peut apporter</h3>
                        <ul className="space-y-1.5 text-sm leading-relaxed text-[#1C1A17]/75">{catalogEntry.goals.map((item) => <li key={item}>· {item}</li>)}</ul>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[#1C1A17]/55">Ce support de lecture est lié au besoin ressorti de tes réponses. Il ne remplace pas un accompagnement professionnel et ne garantit pas un résultat particulier.</p>
                    <Link id="result-offer-action" href={productMapping?.salesPage ?? "/parcours/offre"} className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-7 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto">
                      {getPrimaryOfferButtonLabel(need.id)} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <h2 className="font-serif text-2xl"><LocalText>{"Produit temporairement indisponible"}</LocalText></h2>
                  <p className="text-sm leading-relaxed text-[#1C1A17]/70">Le module reste consultable. La fiche produit et son prix n’ont pas pu être vérifiés auprès de Chariow; aucun montant n’est affiché sans cette vérification.</p>
                  <p className="text-xs text-[#1C1A17]/50">Identifiant Chariow : {catalogEntry.id}</p>
                </div>
              )}

            </section>
            {product && hasVerifiedOneTimePrice(product) && <FloatingAction targetId="result-offer-action" href={productMapping?.salesPage ?? "/parcours/offre"} label={getPrimaryOfferButtonLabel(need.id)} />}
          </main>
          </LocaleAlternative>
        )}
      </div>
    </div>
  );
}
