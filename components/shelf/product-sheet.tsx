"use client";

/* eslint-disable @next/next/no-img-element */

import { useRef } from "react";
import { Dialog } from "radix-ui";
import {
  PRODUCTS,
  PRODUCTS_BY_ID,
  sqSrc,
  sqSrcSet,
  tagLabel,
} from "@/lib/products";
import { formatNumber, formatPrice, formatTime, waLink } from "@/lib/format";
import { CONTACT, instagramDmUrl } from "@/lib/site-config";
import { useIsTouch } from "@/hooks/use-media-query";
import { useCopy } from "@/hooks/use-copy";
import { useProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { Ruler } from "@/components/slicer/ruler";
import { LikeButton } from "./like-button";

/**
 * The quick-view sheet. Built on the Radix dialog primitive for the focus trap, Esc
 * handling and scroll lock, and dressed in the site's own vitrine styling.
 */
export function ProductSheet() {
  const { openId, close, step } = useProductSheet();
  const isTouch = useIsTouch();
  const copy = useCopy();
  const emailRef = useRef<HTMLAnchorElement>(null);

  const product = openId ? PRODUCTS_BY_ID[openId] : null;
  if (!product) return null;

  const position = PRODUCTS.findIndex((p) => p.id === product.id) + 1;
  const ask = `Hi! I'm interested in No. ${product.no}, ${product.title} (${formatPrice(
    product.price,
  )}). Is it available?`;

  const specs: [string, string][] = [
    ["Height", `${product.h} mm`],
    ["Base", product.base],
    ["Material", product.material],
    ["Layer height", `${product.layer.toFixed(2)} mm`],
    ["Layers", formatNumber(product.layers)],
    ["Print time", formatTime(product.mins)],
    ["Material used", product.used],
    ["Finish", product.finish],
    ["Ready in", product.lead],
  ];

  return (
    <Dialog.Root open onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className="sheet" aria-describedby="sheet-desc">
          <Dialog.Close className="close-btn" aria-label="Close">
            <Icon name="i-close" />
          </Dialog.Close>

          <div className="sheet-grid">
            <div
              className="sheet-media"
              style={{ "--vbg": product.bg } as React.CSSProperties}
            >
              <Ruler product={product} box={product.sq} />
              <div className="sheet-stage">
                <img
                  src={sqSrc(product, 896)}
                  srcSet={sqSrcSet(product)}
                  sizes="(min-width:900px) 560px, 100vw"
                  alt={product.alt}
                  width={896}
                  height={896}
                />
                <span className="sheet-no mono">No. {product.no}</span>
              </div>
            </div>

            <div className="sheet-body">
              <div className="sheet-top">
                <p className="sheet-kind mono">{product.kind}</p>
              </div>
              <Dialog.Title className="sheet-title">{product.title}</Dialog.Title>
              <div className="sheet-price">
                <span className="price">{formatPrice(product.price)}</span>
                <span className="sheet-incl mono">Includes finish</span>
              </div>
              <Dialog.Description className="sheet-desc" id="sheet-desc">
                {product.desc}
              </Dialog.Description>

              <div className="sheet-ctas">
                <a
                  className="btn btn-primary"
                  href={waLink(ask)}
                  target="_blank"
                  rel="noopener"
                >
                  <Icon name="i-wa" />
                  Ask about this piece
                </a>
                <LikeButton product={product} variant="plain" />
              </div>

              <div className="sheet-alt">
                <p className="sheet-alt-label">Prefer Instagram or email?</p>
                <div className="sheet-alt-row">
                  <a
                    className="ig-chip"
                    href={instagramDmUrl(isTouch)}
                    target="_blank"
                    rel="noopener"
                    aria-describedby="sheet-ig-note"
                    onClick={() => {
                      void copy(
                        ask,
                        null,
                        "Message copied. Paste it in the Instagram chat.",
                      );
                    }}
                  >
                    <Icon name="i-ig" />
                    Instagram
                  </a>
                  <span className="email-chip email-chip--sm">
                    <a
                      className="email-text"
                      ref={emailRef}
                      href={`mailto:${CONTACT.email}`}
                    >
                      {CONTACT.email}
                    </a>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => void copy(CONTACT.email, emailRef.current)}
                    >
                      Copy
                    </button>
                  </span>
                </div>
                <p className="sheet-alt-note" id="sheet-ig-note">
                  Instagram can&apos;t fill in a message, so the button copies yours.
                  Just paste it in the chat.
                </p>
              </div>

              <dl className="specs">
                {specs.map(([term, value]) => (
                  <div key={term} style={{ display: "contents" }}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="card-tags">
                {product.tags.map((t) => (
                  <li key={t} className="tag">
                    {tagLabel(t)}
                  </li>
                ))}
              </ul>

              <div className="sheet-nav">
                <button
                  className="btn btn-ghost btn-sm"
                  type="button"
                  onClick={() => step(-1)}
                >
                  <Icon name="i-arrow" style={{ transform: "scaleX(-1)" }} />
                  Previous
                </button>
                <span className="sheet-pos mono">
                  {position} / {PRODUCTS.length}
                </span>
                <button
                  className="btn btn-ghost btn-sm"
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
