import type { Metadata } from "next";
import Link from "next/link";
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
      <div className="mx-auto flex min-h-dvh max-w-[840px] flex-col px-6 py-10 sm:px-10 sm:py-14">
        <header className="flex items-center justify-between border-b border-[#D8CFC0]/15 pb-5">
          <span className="text-xs font-medium uppercase tracking-[0.24em] text-[#D9805F]">
            Bloom
          </span>
          <Link
            href="/parcours/resultat"
            className="text-xs text-[#F3EFE6]/60 underline decoration-[#D8CFC0]/25 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
          >
            Revenir à mon espace
          </Link>
        </header>

        <main className="my-auto space-y-8 py-10 sm:py-12">
          <div className="space-y-4">
            <h1 className="font-serif text-3xl leading-[1.15] text-[#F3EFE6] sm:text-[2.6rem]">
              Découvre ce qui peut t’empêcher de{" "}
              <em className="italic font-normal text-[#D9805F]">
                t’exprimer librement
              </em>
              .
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#F3EFE6]/75">
              Cette présentation explore les blocages les plus fréquents lors de
              la prise de parole, leurs mécanismes habituels et des pistes
              pratiques pour gagner en aisance.
            </p>
          </div>

          <WebinarPlayer youtubeId={youtubeId} />

          <div className="flex items-center justify-between pt-2 text-xs text-[#F3EFE6]/50">
            <span>Prends le temps de regarder la présentation en entier.</span>
            <a
              href="#suite-parcours"
              className="text-[#D9805F] underline decoration-[#D9805F]/40 underline-offset-4 transition-colors hover:text-[#F3EFE6]"
            >
              Découvrir la suite ci-dessous ↓
            </a>
          </div>
        </main>
      </div>

      {/* Section de réassurance & disponibilité limitée (défilement après le webinaire) */}
      <section
        id="suite-parcours"
        className="border-t border-[#D8CFC0]/20 bg-[#F3EFE6] text-[#1C1A17]"
      >
        <div className="mx-auto max-w-[840px] space-y-8 px-6 py-16 sm:px-10 sm:py-20">
          <div className="space-y-4 border-l-2 border-[#B84A2E] pl-5 sm:pl-7">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B84A2E]">
              Disponibilité limitée — Cohorte en cours
            </p>
            <h2 className="font-serif text-2xl leading-[1.18] text-[#1C1A17] sm:text-[2.2rem]">
              Tu n’as pas besoin de changer qui tu es pour t’exprimer avec
              aisance.
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#1C1A17]/80">
              Manquer d’assurance ou chercher ses mots face aux autres n’est pas
              une fatalité. Avec une méthode structurée et des exercices
              progressifs, tu peux retrouver du calme, poser tes idées et te
              sentir légitime dans tes échanges.
            </p>
          </div>

          <div className="space-y-3 border-y border-[#D8CFC0] py-6 text-sm leading-relaxed text-[#1C1A17]/80">
            <p className="font-medium text-[#1C1A17]">
              Pourquoi l’accès à cette session reste limité
            </p>
            <p>
              Pour préserver la qualité de l’accompagnement et maintenir les
              conditions actuelles de lancement, l’ouverture de ce programme
              est limitée aux inscriptions de la session en cours.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/offre-guide"
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-3 bg-[#1C1A17] px-8 py-3.5 text-sm font-medium tracking-wide text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] sm:w-auto"
            >
              <span>Accéder au programme maintenant</span>
              <span aria-hidden="true">→</span>
            </Link>
            <span className="text-xs text-[#1C1A17]/60">
              Accès numérique immédiat après validation.
            </span>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D8CFC0]/20 bg-[#1C1A17] px-6 py-6 text-xs text-[#F3EFE6]/55 sm:px-10">
        <div className="mx-auto max-w-[840px]">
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
