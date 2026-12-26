import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/bloom/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_ORIGIN}/parcours`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_ORIGIN}/offre-guide`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_ORIGIN}/webinaire`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/confidentialite`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
