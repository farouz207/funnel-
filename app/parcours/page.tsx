import type { Metadata } from "next";
import { WelcomePageClient } from "@/components/funnel/steps/welcome-page-client";

export const metadata: Metadata = {
  title: "Parcours personnel",
  description:
    "Prends quelques instants pour mieux comprendre ce qui freine ton expression et découvrir des pistes adaptées.",
};

export default function ParcoursPage() {
  return <WelcomePageClient />;
}
