"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import type { Product } from "@/lib/products";
import type { GalleryImage } from "@/lib/catalog";
import { Ruler } from "@/components/slicer/ruler";
import { cn } from "@/lib/utils";

/**
 * The product page's vitrine: the photo on its sampled backdrop with the millimetre
 * ruler beside it, as in the quick-view sheet. With more than one photo a thumbnail
 * strip appears underneath; today each piece has one.
 */
export function ProductGallery({
  product,
  images,
}: {
  product: Product;
  images: GalleryImage[];
}) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  return (
    <div className="grid gap-3">
      <div
        className="grid grid-cols-[40px_minmax(0,1fr)] overflow-hidden rounded-xl text-on-vitrine shadow-e3 [background:linear-gradient(90deg,transparent_39px,var(--vitrine-line)_39px_40px,transparent_40px)_no-repeat,var(--vbg,var(--vitrine))]"
        style={{ "--vbg": product.bg } as React.CSSProperties}
      >
        {/* The ruler is mapped to the main photo's crop, so it only shows for that one. */}
        {index === 0 ? <Ruler product={product} box={product.sq} /> : <span />}
        {/* keyed by photo, so switching photos prints the new one in too */}
        <div key={current.src} className="relative aspect-square motion-safe:animate-print-in">
          <img
            src={current.src}
            srcSet={current.srcSet}
            sizes="(min-width:960px) 50vw, 100vw"
            alt={current.alt}
            width={current.width}
            height={current.height}
            fetchPriority="high"
            className="size-full object-cover"
          />
          <span className="absolute top-4 left-4 font-mono text-micro text-on-vitrine-2 uppercase">
            No. {product.no}
          </span>
        </div>
      </div>

      {images.length > 1 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Photos">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "block size-16 cursor-pointer overflow-hidden rounded-md border-2 border-transparent bg-(--vbg) p-0 transition-[border-color,transform] hover:border-line-2 active:translate-y-px aria-pressed:border-ink",
                )}
                style={{ "--vbg": product.bg } as React.CSSProperties}
              >
                <img src={img.src} alt="" width={64} height={64} className="size-full object-cover" />
                <span className="sr-only">Photo {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
