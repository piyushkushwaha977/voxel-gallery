"use client";

/* eslint-disable @next/next/no-img-element */

import type { Box } from "@/lib/products";
import { LABEL } from "./styles";
import { cn } from "@/lib/utils";

const EDGES = [
  { edge: "top", label: "Top" },
  { edge: "bottom", label: "Bottom" },
  { edge: "left", label: "Left" },
  { edge: "right", label: "Right" },
] as const satisfies readonly { edge: keyof Box; label: string }[];

/** The smallest box, in % of the frame, so the edges can never cross. */
const MIN_SPAN = 2;

const round = (v: number) => Math.round(v * 10) / 10;

/**
 * Where the piece sits in its photo, set with four sliders that move an outline over
 * the exact crop the shop shows (the same URL lib/images.ts builds for the page), so
 * the ruler and the slicer's cut line land where the outline is. Values are % of
 * the frame; each slider stops short of the opposite edge.
 */
export function BoxEditor({
  src,
  alt,
  shape,
  box,
  bg,
  onChange,
}: {
  src: string | null;
  alt: string;
  shape: "square" | "wide";
  box: Box;
  bg: string;
  onChange: (next: Box) => void;
}) {
  const set = (edge: keyof Box, value: number) => {
    const v = round(value);
    const next = { ...box };
    if (edge === "top") next.top = Math.min(v, box.bottom - MIN_SPAN);
    if (edge === "bottom") next.bottom = Math.max(v, box.top + MIN_SPAN);
    if (edge === "left") next.left = Math.min(v, box.right - MIN_SPAN);
    if (edge === "right") next.right = Math.max(v, box.left + MIN_SPAN);
    onChange(next);
  };

  return (
    <div className="grid gap-4">
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border border-line bg-(--vbg)",
          shape === "wide" ? "aspect-4/3" : "aspect-square",
        )}
        style={{ "--vbg": bg } as React.CSSProperties}
      >
        {src ? (
          <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" decoding="async" />
        ) : (
          <p className="absolute inset-0 grid place-items-center p-6 text-center text-ui text-ink-3">
            Upload a photo to place the box on it.
          </p>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-sm border-2 border-focus"
          style={{
            top: `${box.top}%`,
            left: `${box.left}%`,
            width: `${box.right - box.left}%`,
            height: `${box.bottom - box.top}%`,
          }}
        />
      </div>

      <fieldset className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <legend className={cn(LABEL, "mb-2")}>Where the piece sits, % of the frame</legend>
        {EDGES.map(({ edge, label }) => (
          <label key={edge} className="grid gap-1">
            <span className="flex items-baseline justify-between gap-3">
              <span className={LABEL}>{label}</span>
              <span className="font-mono text-mini tracking-mini text-ink-2 tabular-nums">
                {box[edge].toFixed(1)}%
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={0.1}
              value={box[edge]}
              aria-valuetext={`${box[edge].toFixed(1)} percent`}
              onChange={(e) => set(edge, e.currentTarget.valueAsNumber)}
              className="min-h-11 w-full cursor-pointer accent-mat"
            />
          </label>
        ))}
      </fieldset>
    </div>
  );
}
