/*
 * The admin forms' recurring class strings, kept as constants the way CHIP is in
 * components/sections/shelf.tsx. Same tokens and scales as the shop: 44px controls,
 * the one focus ring, mono micro labels.
 */

/** A form panel. */
export const PANEL = "grid content-start gap-5 rounded-lg border border-line bg-surface p-card";

/** The label recipe: uppercase mono micro. */
export const LABEL = "font-mono text-micro text-ink-3 uppercase";

/** A text, number or select control. */
export const INPUT =
  "min-h-11 w-full min-w-0 appearance-none rounded-md border border-line-2 bg-surface px-3 text-ui text-ink transition-[border-color] placeholder:text-ink-3 hover:border-ink focus:border-ink aria-invalid:border-like";

/** A multi-line control. */
export const TEXTAREA = `${INPUT} min-h-24 py-2`;

/** Wraps a <select> to draw the shop's chevron. */
export const SELECT_WRAP =
  "relative block after:pointer-events-none after:absolute after:top-1/2 after:right-4 after:-mt-1.5 after:size-2 after:rotate-45 after:border-r-2 after:border-b-2 after:border-ink-2 after:content-['']";

/** A field's error line. */
export const ERROR = "text-mini text-like";

/** A field's quiet help line. */
export const HINT = "text-mini text-ink-3";

/**
 * A checkbox chip's label, styled off its input (peer). Wrap each input + label pair
 * in <span className="contents">: peer-* compiles to `~`, so without the wrapper a
 * later chip lights up when an earlier box is checked.
 */
export const CHIP_LABEL =
  "inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line-2 px-4 text-ui transition-[background-color,border-color,color,transform] active:translate-y-px peer-not-checked:hover:border-ink peer-not-checked:hover:bg-bg-2 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus";

/** A visually hidden checkbox that still takes focus. */
export const CHIP_INPUT = "peer absolute m-0 size-px opacity-0";
