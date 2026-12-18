import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { WebinarPlayer } from "@/components/webinaire/webinar-player";

export const metadata: Metadata = {
  title: "Présentation vidéo",
  description:
    "Découvre ce qui peut t’empêcher de t’exprimer librement et les premiers repères pour avancer avec confiance.",
};

export default function WebinairePage() {
  const youtubeId =
    process.env.NEXT_PUBLIC_WEBINAR_YOUTUBE_ID || "Ggds9fEpaEo";

  return (
    <div className="min-h-dvh bg-[#1C1A17] text-[#F3EFE6]">
      <div className="mx-auto flex max-w-[900px] flex-col px-4 pb-12 pt-5 sm:px-10 sm:pb-24 sm:pt-12">
        <header className="flex items-center justify-between border-b border-[#D8CFC0]/15 pb-3.5 sm:pb-4">
          <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#D9805F]">
            Bloom
          </span>
          <Link
            href="/parcours/resultat"
            className="text-xs text-[#F3EFE6]/65 underline decoration-[#D8CFC0]/25 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
          >
            Revenir à mon bilan
          </Link>
        </header>

        <main className="space-y-6 pt-6 sm:space-y-9 sm:pt-14">
          <Reveal>
            <div className="space-y-3 sm:space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D9805F]">
                Étape 02 — Présentation
              </p>
              <h1 className="font-serif text-[1.75rem] leading-[1.12] text-[#F3EFE6] sm:text-[2.75rem]">
                Découvre ce qui peut t’empêcher de{" "}
                <em className="italic font-normal text-[#D9805F]">
                  t’exprimer librement
                </em>
                .
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#F3EFE6]/75">
                Cette vidéo explore pourquoi les blocages s’installent au
                moment de prendre la parole, et pose les premiers repères pour
                retrouver du calme et de la clarté.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <WebinarPlayer
              youtubeId={youtubeId}
              scrollTargetId="suite-parcours"
            />
          </Reveal>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CFC0]/15 pt-5 text-xs text-[#F3EFE6]/60">
            <span>
              À la fin de la vidéo, la suite du parcours s’affichera
              automatiquement.
            </span>
            <a
              href="#suite-parcours"
              className="font-medium text-[#D9805F] underline decoration-[#D9805F]/40 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
            >
              Découvrir le guide pratique ↓
            </a>
          </div>
        </main>
      </div>

      {/* Transition éditoriale vers le guide pratique */}
      <section id="suite-parcours" className="bg-[#F3EFE6] text-[#1C1A17]">
        <div className="mx-auto max-w-[900px] px-4 py-12 sm:px-10 sm:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12">
            <Reveal className="md:col-span-6">
              <div className="space-y-5 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
                  Passer à la pratique
                </p>
                <h2 className="font-serif text-[1.75rem] leading-[1.16] text-[#1C1A17] sm:text-[2.25rem]">
                  Tu n’as pas besoin de changer qui tu es pour t’exprimer avec
                  assurance.
                </h2>
                <p className="text-base leading-relaxed text-[#1C1A17]/80">
                  Comprendre d’où vient le blocage est la première étape. Pour le
                  dépasser durablement, il faut une méthode structurée, des
                  exercices concrets et un cadre progressif.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="space-y-6 md:col-span-6">
              <div className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-sm">
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    01
                  </span>
                  <p className="text-[#1C1A17]/85">
                    Clarifier tes idées avant même de prendre la parole.
                  </p>
                </div>
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    02
                  </span>
                  <p className="text-[#1C1A17]/85">
                    Apaiser les réactions physiques liées au stress et au regard
                    des autres.
                  </p>
                </div>
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    03
                  </span>
                  <p className="text-[#1C1A17]/85">
                    S’entraîner pas à pas avec le guide{" "}
                    <strong className="font-medium text-[#1C1A17]">
                      Parle, Ose, Impact
                    </strong>
                    .
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href="/offre-guide"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-4 text-sm font-medium tracking-wide text-[#F3EFE6] transition-all hover:-translate-y-0.5 hover:bg-[#B84A2E]"
                >
                  <span>Découvrir Parle, Ose, Impact</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <p className="text-xs text-[#1C1A17]/60">
                  Offre à disponibilité limitée · Accès numérique immédiat.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D8CFC0]/15 bg-[#1C1A17] px-6 py-6 text-xs text-[#F3EFE6]/55 sm:px-10">
        <div className="mx-auto max-w-[900px]">
          <Link
            href="/confidentialite"
            className="underline decoration-[#D8CFC0]/25 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
          >
            Confidentialité et gestion de tes données
          </Link>
        </div>
      </footer>
    </div>
  );
}
