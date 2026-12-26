import type { Metadata } from "next";
import { SmartFunnelClient } from "@/components/funnel/smart-funnel-client";

export const metadata: Metadata = {
  title: "Parcours personnel",
  description:
    "Réponds à quatre questions et découvre un parcours pédagogique adapté à tes priorités.",
  alternates: { canonical: "/parcours" },
  openGraph: {
    title: "Parcours personnel — Bloom",
    description: "Réponds à quatre questions et découvre un parcours pédagogique adapté à tes priorités.",
    url: "/parcours",
    images: ["/opengraph-image"],
  },
};

export default function ParcoursPage() {
  return <SmartFunnelClient />;
}
