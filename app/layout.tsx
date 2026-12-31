import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { MotionProvider } from "@/components/motion-provider";
import { LocaleProvider } from "@/components/locale-provider";
import { MagneticPointer } from "@/components/ui/magnetic-pointer";
import { SITE_ORIGIN } from "@/lib/bloom/site-url";
import "./globals.css";

const fraunces = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = localFont({
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "Bloom — Mieux te comprendre pour t’exprimer avec confiance",
    template: "%s — Bloom",
  },
  description:
    "Un parcours personnel pour identifier ce qui freine ton expression et poser les bases d’une confiance plus solide.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Bloom",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#F3EFE6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Bloom",
    url: SITE_ORIGIN,
    inLanguage: "fr-FR",
  };

  return (
    <html
      lang="fr"
      className={`${fraunces.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans bg-[#F3EFE6] text-[#1C1A17] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <LocaleProvider><MotionProvider>{children}<MagneticPointer /></MotionProvider></LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
