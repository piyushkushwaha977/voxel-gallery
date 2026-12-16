"use client";

/* eslint-disable @next/next/no-img-element */

import { sqSrc, sqSrcSet, tagLabel, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import Link from "next/link";
import { productHref } from "@/lib/catalog";
import { useOptionalProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { LikeButton } from "./like-button";
import { cn } from "@/lib/utils";

/** The stretched hit area: ::after covers the card, so the whole card is clickable. */
const OPEN =
  "m-0 cursor-pointer appearance-none border-0 bg-transparent p-0 text-left no-underline [color:inherit] [font:inherit] after:absolute after:inset-0 after:z-1 after:content-['']";

/**
 * On the home page the card opens the quick-view sheet. On a page without the sheet
 * (explore, a product page's "More like this") it is a link to the product's own page.
 *
 * `compact` is explore's two-up phone grid: below `sm` the card keeps only what helps
 * you choose at a glance (photo, kind, name, price) and drops the rest. From `sm` up
 * it is the normal card, so the flag changes nothing on larger screens.
 */
export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  /** Hidden in the compact phone card. */
  const full = compact ? "max-sm:hidden" : undefined;
  const sheet = useOptionalProductSheet();

  return (
    <article
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-e2 before:absolute before:inset-x-0 before:top-0 before:z-3 before:h-0.5 before:origin-left before:scale-x-0 before:bg-(--piece) before:transition-transform before:duration-240 before:content-[''] hover:before:scale-x-100 focus-within:before:scale-x-100 transition-[border-color,transform,box-shadow] duration-240 hover:-translate-y-1 hover:border-line-2 hover:shadow-e3 has-[[data-card-open]:focus-visible]:outline-2 has-[[data-card-open]:focus-visible]:outline-offset-3 has-[[data-card-open]:focus-visible]:outline-focus"
      style={{ "--vbg": product.bg, "--piece": product.accent } as React.CSSProperties}
    >
      {/* The sheen sweep is a pseudo-element on this box; motion-safe keeps it off
          for visitors who ask for reduced motion. */}
      <div className="relative aspect-square overflow-hidden bg-(--vbg) text-on-vitrine after:pointer-events-none after:absolute after:inset-x-[12%] after:bottom-[8%] after:h-0.5 after:bg-(--piece) after:opacity-0 after:shadow-[0_0_12px_1px_color-mix(in_srgb,var(--piece)_55%,transparent)] after:content-[''] motion-safe:group-hover:after:animate-scan">
        <img
          src={sqSrc(product, 560)}
          srcSet={sqSrcSet(product)}
          sizes={
            compact
              ? "(min-width:1024px) 400px, 50vw"
              : "(min-width:1024px) 400px, (min-width:600px) 50vw, 100vw"
          }
          width={560}
          height={560}
          loading="lazy"
          decoding="async"
          alt={product.alt}
          className="size-full object-cover transition-transform duration-520 group-hover:scale-[1.04]"
        />
        <span className={cn("absolute top-5 left-4 font-mono text-micro text-on-vitrine-2 uppercase", full)}>No. {product.no}</span>
        <LikeButton product={product} variant="glass" />
        <span className={cn("absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded-sm bg-vitrine-glass px-2 py-1 font-mono text-micro text-on-vitrine uppercase backdrop-blur-sm", full)}>
          H {product.h} mm · {product.material}
        </span>
      </div>
      <div className={cn("flex flex-1 flex-col gap-3 p-5", compact && "max-sm:gap-2 max-sm:p-3")}>
        <p className="font-mono text-micro text-ink-3 uppercase">{product.kind}</p>
        <h3 className={cn("font-display text-title", compact && "max-sm:text-ui")}>
          {sheet ? (
            <button
              type="button"
              data-card-open
              className={OPEN}
              onClick={() => sheet.open(product.id)}
            >
              {product.title}
            </button>
          ) : (
            <Link href={productHref(product)} data-card-open className={OPEN}>
              {product.title}
            </Link>
          )}
        </h3>
        <p className={cn("text-ui text-ink-2", full)}>{product.blurb}</p>
        <ul className={cn("m-0 flex list-none flex-wrap gap-2 p-0", full)}>
          {product.tags.map((t) => (
            <li key={t} className="rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase">
              {tagLabel(t)}
            </li>
          ))}
        </ul>
        <div className={cn("mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line-2 pt-4", compact && "max-sm:pt-2")}>
          <span className={cn("font-display text-numeral tabular-nums", compact && "max-sm:text-body")}>{formatPrice(product.price)}</span>
          <span className={cn("inline-flex items-center gap-1 font-mono text-micro text-mat-ink uppercase", full)} aria-hidden="true">
            Details
            <Icon
              name="i-arrow"
              className="size-4 transition-transform duration-240 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
