"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { useLikes } from "@/hooks/use-likes";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * Glass sits over a product photo, plain sits in the sheet beside the main CTA.
 * A like puts the piece on the visitor's wishlist (hooks/use-likes.ts); signed out,
 * the button sends them to log in instead. The count is the published total plus
 * everyone's real likes.
 */
/* Literal strings per variant: Tailwind's scanner cannot see `like--${variant}`. */
const VARIANT = {
  glass:
    "absolute top-3 right-3 z-2 min-h-11 border border-vitrine-line-2 bg-vitrine-glass text-on-vitrine backdrop-blur-sm hover:border-on-vitrine-2",
  plain:
    "min-h-13 border border-line-2 bg-transparent px-4 text-ink hover:border-ink hover:bg-bg-2",
} as const;

export function LikeButton({
  product,
  variant,
}: {
  product: Product;
  variant: "glass" | "plain";
}) {
  const { isLiked, toggle, countFor } = useLikes();
  const reduced = usePrefersReducedMotion();
  const [popping, setPopping] = useState(false);

  const on = isLiked(product.id);

  return (
    <button
      type="button"
      className={cn(
        "group inline-flex cursor-pointer items-center gap-2 rounded-full px-3 font-mono text-mini tracking-chip tabular-nums transition-[background-color,border-color,transform] active:translate-y-px",
        VARIANT[variant],
      )}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const willBeOn = !on;
        // false when nothing was liked (signed out: on the way to log in)
        const liked = toggle(product.id);
        if (liked && willBeOn && !reduced) {
          setPopping(false);
          // next frame, so the animation restarts even on a rapid re-like
          requestAnimationFrame(() => setPopping(true));
        }
      }}
      /* ends with the animation itself, so no timer can drift from its duration */
      onAnimationEnd={() => setPopping(false)}
    >
      <span className="sr-only">Like {product.title}. Likes: </span>
      <Icon
        name="i-heart"
        className={cn(
          "size-5 fill-none stroke-current stroke-[1.8] [stroke-linejoin:round]",
          "group-aria-pressed:fill-like group-aria-pressed:stroke-like",
          popping && "animate-pop",
        )}
      />
      <span>{formatNumber(countFor(product.id, product.likes))}</span>
    </button>
  );
}
