import { getCatalogProduct, NEEDS, type NeedId } from "@/lib/bloom/product-catalog";
import { PRODUCT_COVER_REGISTRY } from "@/lib/bloom/product-assets";

export interface NeedProductMapping {
  needId: NeedId;
  domain: string;
  productId: string;
  officialProductName: string;
  salesPage: "/parcours/offre";
  imageField: "thumbnail";
  imageRole: "ebook-cover" | "promotional-art";
  imageUrl: string;
  priceSource: "Chariow current_price";
}

/** One joined, checked view of the questionnaire need, Chariow ID, page, image, and live price source. */
export const NEED_PRODUCT_MAPPINGS: NeedProductMapping[] = NEEDS.map((need) => {
  const product = getCatalogProduct(need.productId);
  const asset = PRODUCT_COVER_REGISTRY[need.productId as keyof typeof PRODUCT_COVER_REGISTRY];
  if (!product || product.needId !== need.id || !asset) {
    throw new Error(`Correspondance produit incomplète pour le besoin ${need.id}.`);
  }

  return {
    needId: need.id,
    domain: need.label,
    productId: product.id,
    officialProductName: asset.productName,
    salesPage: "/parcours/offre",
    imageField: asset.imageField,
    imageRole: asset.imageRole,
    imageUrl: asset.imageUrl,
    priceSource: "Chariow current_price",
  };
});

export function getNeedProductMapping(needId: NeedId) {
  return NEED_PRODUCT_MAPPINGS.find((mapping) => mapping.needId === needId) ?? null;
}
