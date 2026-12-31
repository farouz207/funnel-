import { LocalText } from "@/components/locale-provider";
import type { Metadata } from "next";
import { PrivacyRequestForm } from "@/components/privacy/privacy-request-form";
import { BloomHeader } from "@/components/ui/bloom-header";

export const metadata: Metadata = {
  title: "Confidentialité et gestion des données",
  description:
    "Informations sur la collecte, la conservation et l’exercice de tes droits sur Bloom.",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <div className="min-h-dvh bg-[#F3EFE6] text-[#1C1A17]">
      <div className="mx-auto max-w-[700px] px-5 py-6 sm:px-10 sm:py-14">
        <BloomHeader
          stage="confidentialite"
          theme="light"
          rightAction={{
            href: "/parcours",
            label: "Retour au parcours",
          }}
        />

        <main className="space-y-10 py-10">
          <div className="space-y-4">
            <h1 className="font-serif text-3xl leading-[1.15] text-[#1C1A17] sm:text-[2.4rem]">
              <LocalText>{"Confidentialité et respect de tes données"}</LocalText>
            </h1>
            <p className="text-base leading-relaxed text-[#1C1A17]/75">
              <LocalText>{"Bloom collecte uniquement les informations strictement nécessaires à ton parcours personnel."}</LocalText>
            </p>
          </div>

          <section className="space-y-6 border-t border-[#D8CFC0] pt-8 text-sm leading-relaxed text-[#1C1A17]/80">
            <div className="space-y-1.5">
              <h2 className="font-serif text-lg text-[#1C1A17]">
                <LocalText>{"1. Finalité de la collecte"}</LocalText>
              </h2>
              <p>
                <LocalText>{"Ton prénom, ton adresse email et tes réponses au questionnaire permettent d’adapter le message d’accueil et de préparer ton suivi. L’envoi de communications marketing n’est activé que si tu coches volontairement la case dédiée."}</LocalText>
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-serif text-lg text-[#1C1A17]">
                <LocalText>{"2. Durée de conservation"}</LocalText>
              </h2>
              <p>
                <LocalText>{"Tes données sont conservées uniquement pendant la durée nécessaire à l’accompagnement et au suivi de ton intérêt pour Bloom, ou jusqu’à ta demande de suppression."}</LocalText>
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-serif text-lg text-[#1C1A17]">
                <LocalText>{"3. Hébergement et vidéo externe"}</LocalText>
              </h2>
              <p>
                <LocalText>{"L’application et les données sont hébergées sur des infrastructures sécurisées (Vercel et Supabase). La vidéo de présentation utilise YouTube en mode confidentialité renforcée et n’est chargée qu’après ton clic explicite sur lecture."}</LocalText>
              </p>
            </div>
          </section>

          <section className="space-y-5 border-t border-[#D8CFC0] pt-8">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1C1A17]">
                <LocalText>{"Exercer tes droits"}</LocalText>
              </h2>
              <p className="text-sm leading-relaxed text-[#1C1A17]/75">
                <LocalText>{"Tu peux demander à tout moment l’accès, la rectification ou la suppression de tes informations via ce formulaire sécurisé."}</LocalText>
              </p>
            </div>

            <PrivacyRequestForm />
          </section>
        </main>
      </div>
    </div>
  );
}
