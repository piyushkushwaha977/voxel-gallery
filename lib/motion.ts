import type { CSSProperties } from "react";
import type { Transition, Variants } from "motion/react";

/**
 * One restrained reveal, shared by every section below the hero: a short fade and a
 * small rise, once, when the block first comes into view. The hero is the only place
 * that animates beyond this.
 */
/** The site's standard easing, as a cubic-bezier tuple. Same curve as --ease-out. */
export const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

/** 520ms: the slow step of the motion scale, for things that travel. */
export const revealTransition: Transition = {
  duration: 0.52,
  ease: EASE,
};

export const revealViewport = { once: true, amount: 0.25 } as const;

export const reveal: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: revealTransition },
};

/** Parent of a grid or list, so its children come in just behind one another. */
export const revealGroup: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06 } },
};

export const revealChild: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: revealTransition },
};

/**
 * The CSS entrance the hero uses, for the first screen of the inner pages: it runs
 * on the first frame without waiting for hydration, and `--i` staggers it by 60ms a
 * step. motion-safe leaves it off for visitors who ask for less movement.
 */
export const ENTER =
  "motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*60ms)]";

export function enterStep(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
