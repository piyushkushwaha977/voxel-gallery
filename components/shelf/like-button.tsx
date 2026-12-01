"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatNumber } from "@/lib/format";
import { useLikes } from "@/hooks/use-likes";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";

/**
 * Glass sits over a product photo, plain sits in the sheet beside the main CTA.
 * The count is the published total plus this visitor's own like, which is kept in
 * their browser only.
 */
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
      className={popping ? `like like--${variant} pop` : `like like--${variant}`}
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
      <span className="vh">Like {product.title}. Likes: </span>
      <Icon name="i-heart" className="" />
      <span className="like-n">{formatNumber(countFor(product.id, product.likes))}</span>
    </button>
  );
}
