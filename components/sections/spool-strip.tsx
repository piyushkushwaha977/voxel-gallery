"use client";

import { motion } from "motion/react";
import { STUDIO_SPECS } from "@/lib/site-config";
import { revealChild, revealGroup, revealViewport } from "@/lib/motion";

/** A filament-spool label strip: the studio's standing numbers, under the hero. */
export function SpoolStrip() {
  return (
    <section className="spool" aria-label="Studio specs">
      <div className="wrap">
        <motion.dl
          className="spool-list"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {STUDIO_SPECS.map((s) => (
            <motion.div key={s.term} className="spool-item" variants={revealChild}>
              <dt>{s.term}</dt>
              <dd>{s.value}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
