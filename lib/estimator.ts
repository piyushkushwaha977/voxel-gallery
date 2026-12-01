import { formatPrice, waLink } from "./format";

export type EstType = "figure" | "frame" | "lamp" | "keychain" | "desk";
export type EstSize = "s" | "m" | "l";
export type EstFinish = "raw" | "primed" | "painted";

export type EstSelection = {
  type: EstType;
  size: EstSize;
  finish: EstFinish;
};

/** Base price and day range per kind of piece. */
export const EST_TYPE: Record<
  EstType,
  { label: string; base: number; days: [number, number] }
> = {
  figure: { label: "figure", base: 2000, days: [8, 11] },
  frame: { label: "wall frame", base: 2600, days: [9, 12] },
  lamp: { label: "lamp", base: 2400, days: [6, 9] },
  keychain: { label: "keychain", base: 350, days: [2, 3] },
  desk: { label: "desk piece", base: 1600, days: [4, 7] },
};

/** Size multiplier `k` and day offset `d`. */
export const EST_SIZE: Record<
  EstSize,
  { label: string; cm: number; k: number; d: number }
> = {
  s: { label: "small", cm: 10, k: 0.65, d: -1 },
  m: { label: "medium", cm: 18, k: 1, d: 0 },
  l: { label: "large", cm: 30, k: 1.9, d: 3 },
};

export const EST_FINISH: Record<
  EstFinish,
  { label: string; k: number; d: number }
> = {
  raw: { label: "raw print", k: 1, d: -2 },
  primed: { label: "primed", k: 1.15, d: 0 },
  painted: { label: "hand-painted", k: 1.75, d: 3 },
};

/** Option lists, in the order the original lays them out. */
export const EST_TYPE_OPTIONS: { value: EstType; label: string }[] = [
  { value: "figure", label: "Figure" },
  { value: "frame", label: "Wall frame" },
  { value: "lamp", label: "Lamp" },
  { value: "keychain", label: "Keychain" },
  { value: "desk", label: "Desk piece" },
];

export const EST_SIZE_OPTIONS: {
  value: EstSize;
  label: string;
  hint: string;
}[] = [
  { value: "s", label: "Small", hint: "about 10 cm" },
  { value: "m", label: "Medium", hint: "about 18 cm" },
  { value: "l", label: "Large", hint: "about 30 cm" },
];

export const EST_FINISH_OPTIONS: {
  value: EstFinish;
  label: string;
  hint: string;
}[] = [
  { value: "raw", label: "Raw print", hint: "one colour" },
  { value: "primed", label: "Primed", hint: "matte grey" },
  { value: "painted", label: "Hand-painted", hint: "full colour" },
];

/** The original's default selection. */
export const EST_DEFAULT: EstSelection = {
  type: "figure",
  size: "m",
  finish: "painted",
};

/** Round to the nearest ₹50, never below ₹50. */
function round50(x: number): number {
  return Math.max(50, Math.round(x / 50) * 50);
}

export type Estimate = {
  low: number;
  high: number;
  /** Formatted as "₹3,150 – ₹4,050". */
  priceRange: string;
  daysFrom: number;
  daysTo: number;
  /** Formatted as "Ready in about 11 to 15 days". */
  daysLabel: string;
  /** wa.me link carrying the selection and the quoted range. */
  waHref: string;
};

/**
 * Price is base × size × finish, spread -10% / +15% and rounded to ₹50.
 * Lead time adds the size and finish day offsets to the type's range.
 */
export function estimate(sel: EstSelection): Estimate {
  const t = EST_TYPE[sel.type];
  const s = EST_SIZE[sel.size];
  const f = EST_FINISH[sel.finish];

  const mid = t.base * s.k * f.k;
  const low = round50(mid * 0.9);
  const high = round50(mid * 1.15);

  const daysFrom = Math.max(2, t.days[0] + s.d + f.d);
  const daysTo = Math.max(daysFrom + 1, t.days[1] + s.d + f.d + 1);

  const priceRange = `${formatPrice(low)} – ${formatPrice(high)}`;

  return {
    low,
    high,
    priceRange,
    daysFrom,
    daysTo,
    daysLabel: `Ready in about ${daysFrom} to ${daysTo} days`,
    waHref: waLink(
      `Hi! I'd like a custom ${t.label}, ${s.label} (about ${s.cm} cm), ${f.label}. The site estimate was ${formatPrice(low)} to ${formatPrice(high)}. I'll send my reference next.`,
    ),
  };
}
