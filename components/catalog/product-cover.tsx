"use client";

import { useState } from "react";
import { PRODUCT_COVER_REGISTRY } from "@/lib/bloom/product-assets";

interface ProductCoverProps {
  productId: string;
  productName: string;
  src: string | null;
  priority?: boolean;
  className?: string;
}

export function ProductCover({ productId, productName, src, priority = false, className = "" }: ProductCoverProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const showImage = Boolean(src && failedSource !== src);
  const asset = PRODUCT_COVER_REGISTRY[productId as keyof typeof PRODUCT_COVER_REGISTRY];
  const isPromotionalArt = asset?.imageRole === "promotional-art";

  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden border border-[#D8CFC0] bg-[#FAF7F0] ${className}`}
      style={asset ? { aspectRatio: asset.aspectRatio } : undefined}
    >
      {showImage ? (
        // Chariow owns these cover URLs. Keep the full cover visible to protect title and trim.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${productId}:${src}`}
          src={src!}
          alt={`${isPromotionalArt ? "Visuel officiel" : "Couverture de l’ebook"} ${productName}`}
          className="h-full w-full object-contain"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => setFailedSource(src)}
        />
      ) : (
        <div className="flex h-full flex-col justify-between p-5 sm:p-6" role="img" aria-label={`${isPromotionalArt ? "Visuel officiel" : "Couverture de l’ebook"} ${productName} indisponible`}>
          <div className="flex items-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-[#B84A2E]">
            <span className="h-px w-6 bg-[#B84A2E]" /> Bloom
          </div>
          <div className="border-l border-[#B84A2E]/55 pl-4">
            <p className="font-serif text-xl leading-tight text-[#1C1A17] sm:text-2xl">{productName}</p>
            <p className="mt-3 text-[0.62rem] uppercase tracking-[0.16em] text-[#1C1A17]/50">{isPromotionalArt ? "Visuel Chariow temporairement indisponible" : "Couverture temporairement indisponible"}</p>
          </div>
          <div className="h-10 border-t border-[#D8CFC0] pt-3 text-[0.58rem] uppercase tracking-[0.2em] text-[#1C1A17]/45">Ressource numérique</div>
        </div>
      )}
    </div>
  );
}
