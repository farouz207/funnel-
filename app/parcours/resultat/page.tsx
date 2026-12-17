import type { Metadata } from "next";
import { ResultatPageClient } from "@/components/funnel/steps/resultat-page-client";
import { getLatestEmpatheticMessageForSession } from "@/lib/bloom/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ton espace personnel",
  description: "Un message personnel avant d’accéder à ta présentation vidéo Bloom.",
};

export default async function ResultatPage() {
  const serverMessage = await getLatestEmpatheticMessageForSession();
  return <ResultatPageClient serverMessage={serverMessage} />;
}
