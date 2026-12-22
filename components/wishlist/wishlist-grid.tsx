"use client";

import Link from "next/link";
import type { Product } from "@/lib/products";
import { useLikes } from "@/hooks/use-likes";
import { ProductCard } from "@/components/shelf/product-card";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";

export const WISHLIST_GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6";

/**
 * The liked pieces, as the server found them. Each card keeps its heart, and a piece
 * unliked here leaves the list at once: once the likes store has loaded, it is the
 * one that decides what is still on the wishlist.
 */
export function WishlistGrid({ products }: { products: Product[] }) {
  const { isLiked, ready } = useLikes();
  const shown = ready ? products.filter((p) => isLiked(p.id)) : products;

  if (!shown.length) {
    return (
      <div className="grid justify-items-center gap-3 rounded-lg border border-dashed border-line-2 px-6 py-16 text-center">
        <p className="font-display text-title">Nothing on your wishlist yet.</p>
        <p className="max-w-measure text-ink-2 text-pretty">
          Tap the heart on any piece and it waits for you here.
        </p>
        <Link href="/explore" className={btn({ variant: "ghost", size: "sm" })}>
          Explore every piece
          <Icon name="i-arrow" />
        </Link>
      </div>
    );
  }

  return (
    <ul className={`m-0 list-none p-0 ${WISHLIST_GRID}`}>
      {shown.map((p) => (
        <li key={p.id} className="flex min-w-0 *:flex-auto">
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
