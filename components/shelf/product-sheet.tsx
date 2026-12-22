"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { Dialog } from "radix-ui";
import { sqSrc, sqSrcSet, tagLabel } from "@/lib/products";
import { useCatalog } from "@/components/catalog-provider";
import { formatPrice } from "@/lib/format";
import { productHref } from "@/lib/catalog";
import { useProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { Ruler } from "@/components/slicer/ruler";
import { ProductContact } from "@/components/product/product-contact";
import { ProductSpecs } from "@/components/product/product-specs";
import { btn } from "@/lib/button";

/**
 * The quick-view sheet. Built on the Radix dialog primitive for the focus trap, Esc
 * handling and scroll lock, and dressed in the site's own vitrine styling.
 */
export function ProductSheet() {
  const { openId, close, step } = useProductSheet();
  const { products, byId } = useCatalog();

  const product = openId ? (byId.get(openId) ?? null) : null;
  if (!product) return null;

  const position = products.findIndex((p) => p.id === product.id) + 1;

  return (
    <Dialog.Root open onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-80 bg-scrim backdrop-blur-xs motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-81 max-h-[calc(100dvh-40px)] w-[min(1120px,calc(100vw-32px))] max-w-none -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border-0 bg-surface p-0 text-ink shadow-e4 motion-safe:data-[state=open]:animate-sheet-in max-lg:m-0 max-lg:h-dvh max-lg:max-h-dvh max-lg:w-screen max-lg:rounded-none"
          aria-describedby="sheet-desc"
        >
          <Dialog.Close
            className="absolute top-[calc(16px+env(safe-area-inset-top,0px))] right-4 z-3 grid size-11 cursor-pointer place-items-center rounded-full border border-line-2 bg-surface text-ink transition-[border-color,background-color,transform] hover:border-ink hover:bg-bg-2 active:translate-y-px"
            aria-label="Close"
          >
            <Icon name="i-close" />
          </Dialog.Close>

          <div className="grid max-h-[calc(100dvh-40px)] grid-cols-1 overflow-auto overscroll-contain lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:overflow-hidden max-lg:max-h-dvh">
            <div
              className="grid grid-cols-[40px_minmax(0,1fr)] self-start text-on-vitrine [background:linear-gradient(90deg,transparent_39px,var(--vitrine-line)_39px_40px,transparent_40px)_no-repeat,var(--vbg,var(--vitrine))] lg:content-center lg:self-stretch"
              style={{ "--vbg": product.bg } as React.CSSProperties}
            >
              <Ruler product={product} box={product.sq} />
              <div className="relative aspect-square">
                <img
                  src={sqSrc(product, 896)}
                  srcSet={sqSrcSet(product)}
                  sizes="(min-width:900px) 560px, 100vw"
                  alt={product.alt}
                  width={896}
                  height={896}
                />
                <span className="absolute top-4 left-4 font-mono text-micro text-on-vitrine-2 uppercase">No. {product.no}</span>
              </div>
            </div>

            <div className="grid content-start gap-5 p-card pb-[calc(var(--spacing-card)+env(safe-area-inset-bottom,0px))] lg:max-h-[calc(100dvh-40px)] lg:overflow-auto lg:overscroll-contain">
              <div className="flex min-h-11 items-center lg:pr-14">
                <p className="font-mono text-micro text-ink-3 uppercase">{product.kind}</p>
              </div>
              <Dialog.Title className="font-display text-h3 text-balance">{product.title}</Dialog.Title>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-numeral tabular-nums">
                  {formatPrice(product.price)}
                </span>
                <span className="font-mono text-micro text-ink-3 uppercase">Includes finish</span>
              </div>
              <Dialog.Description className="max-w-measure-long text-ink-2" id="sheet-desc">
                {product.desc}
              </Dialog.Description>

              <ProductContact product={product} idPrefix="sheet" />

              <ProductSpecs product={product} />

              <Link
                href={productHref(product)}
                className="inline-flex min-h-11 items-center gap-2 justify-self-start font-mono text-micro text-mat-ink uppercase no-underline transition-colors hover:text-ink"
              >
                Open the full page
                <Icon name="i-arrow" className="size-4" />
              </Link>

              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {product.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase"
                  >
                    {tagLabel(t)}
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <button
                  className={btn({ variant: "ghost", size: "sm" })}
                  type="button"
                  onClick={() => step(-1)}
                >
                  <Icon name="i-arrow" style={{ transform: "scaleX(-1)" }} />
                  Previous
                </button>
                <span className="font-mono text-micro tracking-mini text-ink-3 tabular-nums">
                  {position} / {products.length}
                </span>
                <button
                  className={btn({ variant: "ghost", size: "sm" })}
                  type="button"
                  onClick={() => step(1)}
                >
                  Next
                  <Icon name="i-arrow" />
                </button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
