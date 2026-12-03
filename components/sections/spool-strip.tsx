"use client";

import { motion } from "motion/react";
import { STUDIO_SPECS } from "@/lib/site-config";
import { revealChild, revealGroup, revealViewport } from "@/lib/motion";

/** A filament-spool label strip: the studio's standing numbers, under the hero. */
export function SpoolStrip() {
  return (
    <section
      className="border-y border-line bg-bg-2"
      aria-label="Studio specs"
    >
      <div className="wrap">
        {/*
         * gap-px over a bg-line parent draws the hairlines between cells. The first
         * cell of each row drops its left padding so its text lines up with the page
         * gutter, which is why the nth-child rules change with the column count.
         */}
        <motion.dl
          className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 xl:grid-cols-6
            max-sm:[&>*:nth-child(2n+1)]:pl-0
            sm:max-xl:[&>*:nth-child(3n+1)]:pl-0
            xl:[&>*:first-child]:pl-0"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {STUDIO_SPECS.map((s) => (
            <motion.div
              key={s.term}
              className="grid content-start gap-1.5 bg-bg-2 px-4 pt-4.5 pb-5"
              variants={revealChild}
            >
              <dt className="font-mono text-micro font-stretch-[87.5%] tracking-[0.08em] text-ink-3 uppercase">
                {s.term}
              </dt>
              <dd className="font-display text-[1.06rem] leading-[1.3] font-[650] font-stretch-106% tracking-[-0.015em]">
                {s.value}
              </dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
