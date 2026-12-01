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
      className="card"
      style={{ "--vbg": product.bg } as React.CSSProperties}
    >
      <div className="card-media">
        <img
          src={sqSrc(product, 560)}
          srcSet={sqSrcSet(product)}
          sizes="(min-width:1024px) 400px, (min-width:600px) 50vw, 100vw"
          width={560}
          height={560}
          loading="lazy"
          decoding="async"
          alt={product.alt}
        />
        <span className="card-no mono">No. {product.no}</span>
        <LikeButton product={product} variant="glass" />
        <span className="card-dims mono">
          H {product.h} mm · {product.material}
        </span>
      </div>
      <div className="card-body">
        <p className="card-cat mono">{product.kind}</p>
        <h3 className="card-title">
          {/* ::after on this button covers the card, so the whole card is clickable */}
          <button
            type="button"
            className="card-open"
            onClick={() => sheet.open(product.id)}
          >
            {product.title}
          </button>
        </h3>
        <p className="card-blurb">{product.blurb}</p>
        <ul className="card-tags">
          {product.tags.map((t) => (
            <li key={t} className="tag">
              {tagLabel(t)}
            </li>
          ))}
        </ul>
        <div className="card-foot">
          <span className="price">{formatPrice(product.price)}</span>
          <span className="card-view" aria-hidden="true">
            Details
            <Icon name="i-arrow" className="" />
          </span>
        </div>
      </div>
    </article>
  );
}
