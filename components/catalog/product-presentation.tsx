import { ProductCover } from "@/components/catalog/product-cover";
import { PRODUCT_COVER_REGISTRY } from "@/lib/bloom/product-assets";

interface ProductPresentationProps {
  productId: string;
  productName: string;
  src: string | null;
  priority?: boolean;
  className?: string;
}

export function ProductPresentation({ productId, productName, src, priority = false, className = "" }: ProductPresentationProps) {
  const asset = PRODUCT_COVER_REGISTRY[productId as keyof typeof PRODUCT_COVER_REGISTRY];
  const isBookCover = asset?.imageRole === "ebook-cover";

  return (
    <div
      className={`product-presentation-stage ${isBookCover ? "product-presentation-book" : "product-presentation-art"} ${className}`}
      role="group"
      aria-label={isBookCover ? `Présentation en relief de ${productName}` : `Visuel officiel Chariow de ${productName}`}
    >
      {isBookCover ? (
        <div className="product-book-object" style={asset ? { aspectRatio: asset.aspectRatio } : undefined}>
          <div className="product-book-pages" aria-hidden="true" />
          <ProductCover productId={productId} productName={productName} src={src} priority={priority} className="product-book-face h-full w-full" />
        </div>
      ) : (
        <div className="product-art-object" style={asset ? { aspectRatio: asset.aspectRatio } : undefined}>
          <ProductCover productId={productId} productName={productName} src={src} priority={priority} className="product-art-face h-full w-full" />
        </div>
      )}
    </div>
  );
}
