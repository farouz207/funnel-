import type { ChariowProductSummary } from "@/lib/chariow/client";

export type ProductVisualRole = "ebook-cover" | "promotional-art";

/** Audited Chariow thumbnail assets, selected per exact product ID after visual review. */
export const PRODUCT_COVER_REGISTRY = {
  prd_kiiv88rp: { productName: "NE PAS PASSER À CÔTÉ DE SA VIE", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/8DfHmYJsUn6yNWEWDaXvgcXK45pbkIeqIfeW5URN.png" },
  prd_blh5yjvs: { productName: "CONSTRUIS TA RÉUSSITE", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/N8DFmcGOr3xf6CijD7Wt8re0jDoZUGyQKJmN0C1Q.png" },
  prd_gmy2xm4v: { productName: "Le Pouvoir De Prendre Soin De Soi", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/Y6ZxbYfgh9EbgnmTk8YqumIylgTMV0KO6DeIJwzF.png" },
  prd_xbq4d048: { productName: "DÉCRYPTE LES AUTRES", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/lCdi5lMpao7F4eRjIEdQJ2Dmv6S3k0hF8wLlDXwf.png" },
  prd_eyp8iae0: { productName: "L'intelligence Emotionnelle", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/VVmlenkYyGIE5ALMm2N0QfidhVmRolcD6A7GAa2g.png" },
  prd_em0o0etu: { productName: "LE TEMPS NE T'ATTEND PAS", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/DSYuMsvGPbjLEerYYZOFAcZjQnV89usLq0SkoxEV.png" },
  prd_mjgnoduw: { productName: "MAÎTRE DE TOI", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/30Guq8qbH56NaC1V19nkgd7We34aQBWJvzE5NOKI.png" },
  prd_k7csju40: { productName: "L'ESPRIT DU COMBATTANT", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/pTbdF9rYrpMAiUNgFlDcG0g5NFsmHM6T9tTxM810.png" },
  prd_54p6et1s: { productName: "INCASSABLE", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/u7ICyduacgCvmtJrwcWa1dsevnzpNSoCKvVK0Jlr.png" },
  prd_02fasuix: { productName: "L'art de se connaître", imageField: "thumbnail", imageRole: "ebook-cover", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/x16876uIIvgIWzWvxEma4Zw8TXypY4qyuaaQOg91.png" },
  prd_xliy797i: { productName: "Charisme & Séduction – Le guide pour développer une présence magnétique", imageField: "thumbnail", imageRole: "promotional-art", aspectRatio: "1122 / 1402", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/H5PagJsSD9fHMKIfMurBLhdRaqdk77bgroUskWn1.png" },
  prd_vqzd2xnd: { productName: "Parle Ose Impact: Transform Your Mindset & Achieve Success", imageField: "thumbnail", imageRole: "promotional-art", aspectRatio: "1 / 1", imageUrl: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_cuh9qbkyd0f8/g9g6JInSiEZBWvIbKe4sly87XV5e4efBeI7ZhioF.png" },
} as const satisfies Record<string, {
  productName: string;
  imageField: "thumbnail";
  imageRole: ProductVisualRole;
  aspectRatio: string;
  imageUrl: string;
}>;

const ALLOWED_IMAGE_HOSTS = ["chariow.com", "chariowcdn.com"];

/** Fails closed on ID, name, URL, or host mismatch; never borrows another product's image. */
export function getExactProductCoverUrl(productId: string, product: ChariowProductSummary | null): string | null {
  const asset = PRODUCT_COVER_REGISTRY[productId as keyof typeof PRODUCT_COVER_REGISTRY];
  if (!product || !asset || product.id !== productId || product.name !== asset.productName) return null;
  if (product.thumbnailUrl !== asset.imageUrl) return null;

  try {
    const url = new URL(asset.imageUrl);
    const allowedHost = ALLOWED_IMAGE_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
    return url.protocol === "https:" && allowedHost ? url.toString() : null;
  } catch {
    return null;
  }
}
