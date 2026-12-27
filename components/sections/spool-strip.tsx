"use client";

import { motion } from "motion/react";
import { studioSpecs } from "@/lib/site-config";
import { revealChild, revealGroup, revealViewport } from "@/lib/motion";

/**
 * A filament-spool label strip: the studio's standing numbers under the hero, each on
 * a swatch of one piece's colour, so the strip reads as the filament shelf it is named
 * after and introduces the palette the rest of the page uses.
 */
export function SpoolStrip({
  accents,
  priceFrom,
}: {
  /** The hero pieces' colours, in rotation order. */
  accents: string[];
  /** The cheapest piece's price, as shown. */
  priceFrom: string;
}) {
  return (
    <section className="border-y border-line bg-bg-2" aria-label="Studio specs">
      <div className="wrap">
        {/*
         * Hairlines are a left border per cell. The first cell of each row drops its
         * border and left padding so its text lines up with the page gutter, which is
         * why those rules change with the column count. Mutually exclusive ranges,
         * because overlapping max-* variants race.
         */}
        <motion.dl
          className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6
            max-sm:[&>*:nth-child(2n+1)]:border-l-0 max-sm:[&>*:nth-child(2n+1)]:pl-0
            sm:max-xl:[&>*:nth-child(3n+1)]:border-l-0 sm:max-xl:[&>*:nth-child(3n+1)]:pl-0
            xl:[&>*:first-child]:border-l-0 xl:[&>*:first-child]:pl-0"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {studioSpecs(priceFrom).map((s, i) => (
            <motion.div
              key={s.term}
              className="grid content-start gap-2 border-l border-line px-4 py-5 before:mb-1 before:block before:h-1 before:w-8 before:rounded-full before:bg-(--piece) before:content-['']"
              style={
                { "--piece": accents[i % accents.length] } as React.CSSProperties
              }
              variants={revealChild}
            >
              <dt className="font-mono text-micro text-ink-3 uppercase">{s.term}</dt>
              <dd className="font-display text-title">{s.value}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
