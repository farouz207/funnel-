import { LocalText } from "@/components/locale-provider";
import { FloatingAction } from "@/components/ui/floating-action";
import type { Metadata } from "next";
import Link from "next/link";
import { BloomHeader } from "@/components/ui/bloom-header";
import { Reveal } from "@/components/ui/reveal";
import { WebinarPlayer } from "@/components/webinaire/webinar-player";

export const metadata: Metadata = {
  title: "Présentation vidéo",
  description:
    "Découvre ce qui peut t’empêcher de t’exprimer librement et les premiers repères pour avancer avec confiance.",
  alternates: { canonical: "/webinaire" },
  openGraph: {
    title: "Présentation vidéo — Bloom",
    description: "Les premiers repères pour t’exprimer librement et avancer avec confiance.",
    url: "/webinaire",
    images: ["/opengraph-image"],
  },
};

export default function WebinairePage() {
  const youtubeId =
    process.env.NEXT_PUBLIC_WEBINAR_YOUTUBE_ID || "Ggds9fEpaEo";

  return (
    <div className="min-h-dvh bg-[#1C1A17] text-[#F3EFE6]">
      <div className="mx-auto flex max-w-[900px] flex-col px-5 pb-14 pt-5 sm:px-10 sm:pb-24 sm:pt-10">
        <BloomHeader
          stage="webinaire"
          theme="dark"
          rightAction={{
            href: "/parcours/resultat",
            label: "Revenir à mon message",
          }}
        />

        <main className="space-y-7 pt-8 sm:space-y-9 sm:pt-12">
          <Reveal>
            <div className="space-y-3.5 sm:space-y-4">
              <h1 className="font-serif text-[1.95rem] leading-[1.12] text-[#F3EFE6] sm:text-[2.8rem]">
                Découvre ce qui peut t’empêcher de{" "}
                <em className="italic font-normal text-[#D9805F]">
                  <LocalText>{"t’exprimer librement"}</LocalText>
                </em>
                .
              </h1>
              <p className="max-w-2xl text-[0.95rem] leading-relaxed text-[#F3EFE6]/75 sm:text-base">
                <LocalText>{"Cette vidéo explore pourquoi les blocages s’installent au moment de prendre la parole, et pose les premiers repères pour retrouver du calme et de la clarté."}</LocalText>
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
              <LocalText>{"La suite s’affichera automatiquement à la fin de la vidéo."}</LocalText>
            </span>
            <a
              href="#suite-parcours"
              className="text-[#D9805F] underline decoration-[#D9805F]/40 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
            >
              <LocalText>{"Aller à la suite ↓"}</LocalText>
            </a>
          </div>
        </main>
      </div>

      {/* Transition éditoriale vers le guide pratique */}
      <section
        id="suite-parcours"
        className="border-t border-[#D8CFC0]/20 bg-[#F3EFE6] text-[#1C1A17]"
      >
        <div className="mx-auto max-w-[900px] px-5 py-14 sm:px-10 sm:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-14">
            <Reveal className="md:col-span-6">
              <div className="space-y-4 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B84A2E]">
                  Passer à la pratique
                </p>
                <h2 className="font-serif text-[1.75rem] leading-[1.15] text-[#1C1A17] sm:text-[2.25rem]">
                  <LocalText>{"Tu n’as pas besoin de changer qui tu es pour t’exprimer avec assurance."}</LocalText>
                </h2>
                <p className="text-[0.95rem] leading-relaxed text-[#1C1A17]/80 sm:text-base">
                  <LocalText>{"Comprendre d’où vient le blocage est la première étape. Pour le dépasser durablement, il faut des repères concrets et une pratique progressive."}</LocalText>
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="space-y-7 md:col-span-6">
              <div className="divide-y divide-[#D8CFC0] border-y border-[#D8CFC0] text-sm">
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    01
                  </span>
                  <p className="text-[#1C1A17]/85">
                    <LocalText>{"Clarifier tes idées avant même de prendre la parole."}</LocalText>
                  </p>
                </div>
                <div className="flex items-baseline gap-4 py-4">
                  <span className="font-serif text-sm italic text-[#B84A2E]">
                    02
                  </span>
                  <p className="text-[#1C1A17]/85">
                    <LocalText>{"Apaiser les réactions physiques liées au stress et au regard des autres."}</LocalText>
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

              <div className="space-y-2.5">
                <Link
                  href="/offre-guide"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#1C1A17] px-9 py-3.5 text-sm font-medium text-[#F3EFE6] transition-all hover:-translate-y-0.5 hover:bg-[#B84A2E]"
                >
                  <span><LocalText>{"Découvrir Parle, Ose, Impact"}</LocalText></span>
                  <span aria-hidden="true">→</span>
                </Link>
                <p className="text-center text-xs text-[#1C1A17]/60 sm:text-left">
                  <LocalText>{"Accès numérique immédiat après validation."}</LocalText>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <FloatingAction targetId="suite-parcours" href="#suite-parcours" label="Découvrir la suite" />
      <footer className="border-t border-[#D8CFC0]/15 bg-[#1C1A17] px-5 py-6 text-xs text-[#F3EFE6]/55 sm:px-10">
        <div className="mx-auto max-w-[900px]">
          <Link
            href="/confidentialite"
            className="underline decoration-[#D8CFC0]/25 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
          >
            <LocalText>{"Confidentialité et gestion de tes données"}</LocalText>
          </Link>
        </div>
      </footer>
    </div>
  );
}
