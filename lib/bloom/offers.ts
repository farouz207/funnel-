export type OfferCode = "guide" | "charisme";

export interface OfferConfig {
  code: OfferCode;
  title: string;
  subtitle: string;
  anchorPriceFormatted: string;
  defaultPriceFormatted: string;
}

export const OFFERS_CONFIG: Record<OfferCode, OfferConfig> = {
  guide: {
    code: "guide",
    title: "Guide de confiance — Programme Fondamental",
    subtitle:
      "Poser des bases concrètes pour dépasser la peur du regard, structurer ta parole et gagner en calme.",
    anchorPriceFormatted: "29 900 FCFA",
    defaultPriceFormatted: "19 900 FCFA",
  },
  charisme: {
    code: "charisme",
    title: "Charisme et séduction — Programme Avancé",
    subtitle:
      "Développer ta présence, captiver l’attention naturellement et t’affirmer dans tes relations.",
    anchorPriceFormatted: "59 900 FCFA",
    defaultPriceFormatted: "39 900 FCFA",
  },
};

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
