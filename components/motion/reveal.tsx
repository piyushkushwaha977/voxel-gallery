"use client";

import { motion } from "motion/react";
import { reveal, revealChild, revealGroup, revealViewport } from "@/lib/motion";

/*
 * The home page's scroll reveals, as small client islands a server page can wrap
 * around its own markup. Same variants, same once-only viewport, and MotionConfig
 * reducedMotion="user" in the theme provider drops the movement where asked.
 */

export function Reveal({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="shown"
      viewport={revealViewport}
    >
      {children}
    </motion.div>
  );
}

/** A list whose items come in just behind one another. */
export function RevealList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.ul
      className={className}
      variants={revealGroup}
      initial="hidden"
      whileInView="shown"
      viewport={revealViewport}
    >
      {children}
    </motion.ul>
  );
}

export function RevealItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.li className={className} variants={revealChild}>
      {children}
    </motion.li>
  );
}
