import type { Metadata } from "next";
import { SmartFunnelClient } from "@/components/funnel/smart-funnel-client";

export const metadata: Metadata = {
  title: "Parcours personnel",
  description:
    "Réponds à quatre questions et découvre un parcours pédagogique adapté à tes priorités.",
};

export default function ParcoursPage() {
  return <SmartFunnelClient />;
}
