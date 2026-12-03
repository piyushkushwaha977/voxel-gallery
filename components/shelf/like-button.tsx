"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { useLikes } from "@/hooks/use-likes";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * Glass sits over a product photo, plain sits in the sheet beside the main CTA.
 * The count is the published total plus this visitor's own like, which is kept in
 * their browser only.
 */
/* Literal strings per variant: Tailwind's scanner cannot see `like--${variant}`. */
const VARIANT = {
  glass:
    "absolute top-2.5 right-2.5 z-2 border border-vitrine-line-2 bg-vitrine-glass text-on-vitrine backdrop-blur-[8px] hover:border-on-vitrine-2",
  plain:
    "min-h-12.5 border border-line-2 bg-transparent pr-4.5 pl-4 text-[0.82rem] text-ink hover:border-ink",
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
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const on = isLiked(product.id);

  return (
    <button
      type="button"
      className={cn(
        "group inline-flex min-h-10 cursor-pointer items-center gap-[7px] rounded-full pr-[13px] pl-[11px] font-mono text-[0.76rem] font-stretch-[87.5%] tracking-[0.02em] tabular-nums transition-[background-color,border-color] duration-150",
        VARIANT[variant],
      )}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const willBeOn = !on;
        toggle(product.id);
        if (willBeOn && !reduced) {
          setPopping(false);
          clearTimeout(timer.current);
          // next frame, so the animation restarts even on a rapid re-like
          requestAnimationFrame(() => setPopping(true));
          timer.current = window.setTimeout(() => setPopping(false), 500);
        }
      }}
    >
      <span className="sr-only">Like {product.title}. Likes: </span>
      <Icon
        name="i-heart"
        className={cn(
          "size-[18px] fill-none stroke-current stroke-[1.8] [stroke-linejoin:round]",
          "group-aria-pressed:fill-like group-aria-pressed:stroke-like",
          popping && "animate-pop",
        )}
      />
      <span>{formatNumber(countFor(product.id, product.likes))}</span>
    </button>
  );
}
