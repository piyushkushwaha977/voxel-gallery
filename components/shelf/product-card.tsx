"use client";

/* eslint-disable @next/next/no-img-element */

import { sqSrc, sqSrcSet, tagLabel, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { useProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { LikeButton } from "./like-button";

export function ProductCard({ product }: { product: Product }) {
  const sheet = useProductSheet();

  return (
    <article
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:-translate-y-[3px] hover:border-line-2 hover:shadow-[0_26px_50px_-32px_var(--shadow)] has-[[data-card-open]:focus-visible]:outline-2 has-[[data-card-open]:focus-visible]:outline-offset-[3px] has-[[data-card-open]:focus-visible]:outline-focus"
      style={{ "--vbg": product.bg } as React.CSSProperties}
    >
      {/* The sheen sweep is a pseudo-element on this box; motion-safe keeps it off
          for visitors who ask for reduced motion. */}
      <div className="relative aspect-square overflow-hidden bg-(--vbg) text-on-vitrine after:pointer-events-none after:absolute after:inset-x-[12%] after:bottom-[8%] after:h-0.5 after:bg-layer after:opacity-0 after:shadow-[0_0_12px_1px_var(--layer-glow)] after:content-[''] motion-safe:group-hover:after:animate-scan">
        <img
          src={sqSrc(product, 560)}
          srcSet={sqSrcSet(product)}
          sizes="(min-width:1024px) 400px, (min-width:600px) 50vw, 100vw"
          width={560}
          height={560}
          loading="lazy"
          decoding="async"
          alt={product.alt}
          className="size-full object-cover transition-transform duration-600 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute top-[21px] left-[18px] font-mono font-stretch-[87.5%] tracking-[0.04em] text-[0.68rem] tracking-[0.08em] text-on-vitrine-2 uppercase">No. {product.no}</span>
        <LikeButton product={product} variant="glass" />
        <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] overflow-hidden rounded-[5px] bg-[rgba(8,11,15,0.74)] px-2 py-[5px] font-mono font-stretch-[87.5%] tracking-[0.04em] text-[0.64rem] tracking-[0.07em] text-ellipsis whitespace-nowrap text-on-vitrine uppercase backdrop-blur-[8px]">
          H {product.h} mm · {product.material}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-4.5 pt-4.5 pb-4">
        <p className="font-mono font-stretch-[87.5%] tracking-[0.04em] text-micro tracking-[0.08em] text-ink-3 uppercase">{product.kind}</p>
        <h3 className="font-display text-[1.32rem] leading-[1.12] font-[720] font-stretch-104% tracking-[-0.025em]">
          {/* ::after on this button covers the card, so the whole card is clickable */}
          <button
            type="button"
            data-card-open
            className="m-0 cursor-pointer appearance-none border-0 bg-transparent p-0 text-left [color:inherit] [font:inherit] after:absolute after:inset-0 after:z-1 after:content-['']"
            onClick={() => sheet.open(product.id)}
          >
            {product.title}
          </button>
        </h3>
        <p className="text-[0.95rem] leading-[1.5] text-ink-2">{product.blurb}</p>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {product.tags.map((t) => (
            <li key={t} className="rounded-[4px] border border-line-2 px-2 py-[5px] font-mono font-stretch-[87.5%] tracking-[0.04em] text-[0.64rem] tracking-[0.05em] text-ink-2 uppercase">
              {tagLabel(t)}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line-2 pt-3.5">
          <span className="font-display text-[1.4rem] leading-none font-[760] font-stretch-110% tracking-[-0.025em] tabular-nums">{formatPrice(product.price)}</span>
          <span className="inline-flex items-center gap-1.5 font-mono font-stretch-[87.5%] tracking-[0.04em] text-[0.68rem] tracking-[0.07em] text-mat-ink uppercase" aria-hidden="true">
            Details
            <Icon
              name="i-arrow"
              className="size-4 transition-transform duration-200 group-hover:translate-x-[3px]"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
