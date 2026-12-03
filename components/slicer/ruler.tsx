"use client";

import { useEffect, useRef, useState } from "react";
import type { Box, Product } from "@/lib/products";
import { cn } from "@/lib/utils";

/**
 * A millimetre scale beside the piece, mapped to where the subject actually sits in
 * the photo rather than to the frame. Short pieces get 5 mm steps, taller ones 10 mm,
 * and the real height is called out on a highlighted tick at the top.
 */
export function Ruler({
  product,
  box,
  id,
  className,
}: {
  product: Product;
  box: Box;
  id?: string;
  /** The slicer gives it a right border; the product sheet does not. */
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(300);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setHeight(el.clientHeight || 300);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const step = product.h <= 100 ? 5 : 10;
  const major = product.h <= 100 ? 25 : 50;
  const span = box.bottom - box.top;

  const ticks: { mm: number; top: string; major: boolean; labelled: boolean }[] = [];
  for (let mm = 0; mm < product.h; mm += step) {
    const isMajor = mm % major === 0;
    ticks.push({
      mm,
      top: `${(box.bottom - (mm / product.h) * span).toFixed(2)}%`,
      major: isMajor,
      // skip a label that would collide with the height callout at the top
      labelled: isMajor && product.h - mm >= major * 0.45,
    });
  }

  /* px between the top of the ruler and the top of the piece */
  const roomAbove = (height * box.top) / 100;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      id={id}
      ref={ref}
      aria-hidden="true"
    >
      {ticks.map((t) => (
        <span
          key={`t-${t.mm}`}
          className={cn("absolute right-0 h-px w-1.5 bg-on-vitrine-3", t.major && "w-3 bg-on-vitrine-2")}
          style={{ top: t.top }}
        />
      ))}
      {ticks
        .filter((t) => t.labelled)
        .map((t) => (
          <span key={`l-${t.mm}`} className="absolute right-4 -translate-y-1/2 text-right font-mono text-[0.6rem] font-stretch-75% leading-none text-on-vitrine-2 tabular-nums max-sm:right-2.5 max-sm:text-[0.55rem]" style={{ top: t.top }}>
            {t.mm}
          </span>
        ))}
      <span
        className={cn("absolute right-0 h-px w-1.5 bg-on-vitrine-3", "w-full bg-layer opacity-75")}
        style={{ top: `${box.top}%` }}
      />
      <span
        className={cn("absolute right-4 -translate-y-1/2 text-right font-mono text-[0.6rem] font-stretch-75% leading-none text-on-vitrine-2 tabular-nums max-sm:right-2.5 max-sm:text-[0.55rem]", "right-auto left-1.5 translate-y-[calc(-100%-5px)] text-left font-semibold text-layer max-sm:left-[3px]", roomAbove < 30 && "translate-y-[5px]")}
        style={{ top: `${box.top}%` }}
      >
        {product.h}
        <small className="mt-0.5 block text-[0.85em] font-medium opacity-80">mm</small>
      </span>
    </div>
  );
}
