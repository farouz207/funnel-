export type OfferCode = "guide" | "charisme";

export interface OfferConfig {
  code: OfferCode;
  eyebrow: string;
  title: string;
  subtitle: string;
  anchorPriceFormatted: string;
  defaultPriceFormatted: string;
  reassurancePoints: readonly string[];
  themesHeading: string;
  themesDisclaimer?: string;
  themes: readonly { number: string; title: string }[];
  benefitsHeading: string;
  benefits: readonly string[];
}

export const OFFERS_CONFIG: Record<OfferCode, OfferConfig> = {
  guide: {
    code: "guide",
    eyebrow: "Guide de confiance — Étape 01",
    title: "Parle, Ose, Impact",
    subtitle:
      "Le guide pratique pour prendre la parole en public, clarifier ton message et dépasser la peur du regard des autres.",
    anchorPriceFormatted: "29 900 FCFA",
    defaultPriceFormatted: "19 900 FCFA",
    reassurancePoints: [
      "Accès numérique immédiat après validation",
      "Exercices pratiques, auto-évaluations et plan sur 30 jours",
      "Consultation fluide sur téléphone et ordinateur",
    ],
    themesHeading: "Les 7 grands thèmes explorés",
    themesDisclaimer:
      "Plan indicatif des axes abordés dans l’ouvrage (exercices pratiques inclus).",
    themes: [
      { number: "01", title: "Comprendre sa peur" },
      { number: "02", title: "Maîtriser son corps et sa respiration" },
      { number: "03", title: "Clarifier son message" },
      { number: "04", title: "Structurer son discours" },
      { number: "05", title: "Travailler sa voix et son style" },
      { number: "06", title: "Entrer en relation avec son public" },
      { number: "07", title: "S’entraîner et ancrer la confiance" },
    ],
    benefitsHeading: "Ce que ce guide t’aide à développer",
    benefits: [
      "Apprendre à mieux structurer ses idées avant de parler.",
      "Travailler sa clarté d’expression au quotidien.",
      "Mieux préparer ses interventions importantes.",
      "Apprendre à gérer son stress au moment de prendre la parole.",
      "Développer progressivement son assurance grâce à la pratique.",
    ],
  },
  charisme: {
    code: "charisme",
    eyebrow: "Étape complémentaire — Étape 02",
    title: "Charisme et séduction",
    subtitle:
      "La suite logique après Parle, Ose, Impact : passer de la maîtrise de sa parole à une présence naturelle qui marque les esprits.",
    anchorPriceFormatted: "59 900 FCFA",
    defaultPriceFormatted: "39 900 FCFA",
    reassurancePoints: [
      "Proposition facultative en complément du Guide",
      "Accès numérique immédiat envoyé par email",
      "Consultation fluide sur téléphone et ordinateur",
    ],
    themesHeading: "Les 5 axes de progression abordés",
    themes: [
      { number: "01", title: "Le développement du charisme" },
      { number: "02", title: "La présence et l’assurance naturelle" },
      { number: "03", title: "L’amélioration des interactions" },
      { number: "04", title: "La séduction et l’attitude" },
      { number: "05", title: "La création de connexions authentiques" },
    ],
    benefitsHeading: "Ce que cette étape apporte de différent",
    benefits: [
      "Là où Parle, Ose, Impact t’aide à dépasser le trac et structurer tes mots, Charisme et séduction approfondit ton impact relationnel.",
      "Renforcer ta présence dans tes échanges sans artifice ni jeu de rôle.",
      "Créer des relations plus fluides, sincères et mémorables.",
    ],
  },
};

/**
 * Formats a numeric price consistently in French FCFA typography (e.g. "19 900 FCFA").
 */
export function formatOfferPrice(params: {
  priceValue: number | null | undefined;
  currency: string | null | undefined;
  fallbackFormatted: string;
}): string {
  const { priceValue, currency, fallbackFormatted } = params;
  if (typeof priceValue !== "number" || !Number.isFinite(priceValue)) {
    return fallbackFormatted;
  }

  const formattedNumber = Math.round(priceValue)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");

  if (
    !currency ||
    currency.toUpperCase() === "XOF" ||
    currency.toUpperCase() === "XAF"
  ) {
    return `${formattedNumber} FCFA`;
  }

  return `${formattedNumber} ${currency.toUpperCase()}`;
}

export function getChariowProductId(code: OfferCode): string | null {
  const value =
    code === "guide"
      ? process.env.CHARIOW_GUIDE_PRODUCT_ID
      : process.env.CHARIOW_CHARISME_PRODUCT_ID;
  return value && value.trim().length > 0 ? value.trim() : null;
}

export function resolveOfferCodeByProductId(
  externalProductId: string | undefined,
): OfferCode | null {
  if (!externalProductId) return null;
  const trimmed = externalProductId.trim();
  if (trimmed === getChariowProductId("guide")) return "guide";
  if (trimmed === getChariowProductId("charisme")) return "charisme";
  return null;
}
