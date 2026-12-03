/**
 * Breakpoints that JavaScript needs to agree with CSS about.
 *
 * The hero slicer switches to its 4:3 crop here, and three separate things have
 * to make the same decision: the `useIsWide` media query, the `<source media>`
 * on each <picture>, and the `wide:` variant in the markup. Keep this in step
 * with `--breakpoint-wide` in app/globals.css.
 */
export const WIDE_PX = 1100;
export const WIDE_MQ = `(min-width:${WIDE_PX}px)`;

/** `sizes` for the wide 4:3 crop, and for the square one below that. */
export const WIDE_SIZES = "(min-width:1280px) 700px, 56vw";
export const SQUARE_SIZES = "100vw";
