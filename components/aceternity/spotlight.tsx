"use client";

import { motion } from "motion/react";

/**
 * Aceternity's spotlight, retuned for this page: a single wide cutting-mat-green wash
 * behind the headline that eases in once and then holds. It sits under everything
 * (z-index below the hero's own content) and never animates again.
 */
export function Spotlight({ className }: { className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, delay: 0.2, ease: "easeOut" }}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
        background:
          "radial-gradient(42% 46% at 22% 8%, color-mix(in srgb, var(--mat-ink) 16%, transparent) 0%, transparent 70%)",
      }}
    />
  );
}
