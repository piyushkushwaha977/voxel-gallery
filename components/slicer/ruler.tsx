"use client";

import { useEffect, useRef, useState } from "react";
import type { Box, Product } from "@/lib/products";

/**
 * A millimetre scale beside the piece, mapped to where the subject actually sits in
 * the photo rather than to the frame. Short pieces get 5 mm steps, taller ones 10 mm,
 * and the real height is called out on a highlighted tick at the top.
 */
export function Ruler({
  product,
  box,
  id,
}: {
  product: Product;
  box: Box;
  id?: string;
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
    <div className="ruler" id={id} ref={ref} aria-hidden="true">
      {ticks.map((t) => (
        <span
          key={`t-${t.mm}`}
          className={t.major ? "tick major" : "tick"}
          style={{ top: t.top }}
        />
      ))}
      {ticks
        .filter((t) => t.labelled)
        .map((t) => (
          <span key={`l-${t.mm}`} className="tick-label" style={{ top: t.top }}>
            {t.mm}
          </span>
        ))}
      <span className="tick top" style={{ top: `${box.top}%` }} />
      <span
        className={roomAbove < 30 ? "tick-label top below" : "tick-label top"}
        style={{ top: `${box.top}%` }}
      >
        {product.h}
        <small>mm</small>
      </span>
    </div>
  );
}
