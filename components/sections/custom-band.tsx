"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  EST_DEFAULT,
  EST_FINISH_OPTIONS,
  EST_SIZE_OPTIONS,
  EST_TYPE_OPTIONS,
  estimate,
  type EstFinish,
  type EstSelection,
  type EstSize,
  type EstType,
} from "@/lib/estimator";
import { useWaLink } from "@/components/contact-provider";
import { reveal, revealViewport } from "@/lib/motion";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";

/**
 * A steel rule across the top of the band: a tick every centimetre, a long tick every
 * 5 cm, a number every 10 cm. 28px to the centimetre, mirrored in art-band-ruler.
 */
function BandRuler() {
  const marks = [];
  for (let cm = 0; cm <= 100; cm += 10) {
    marks.push(
      <span
        key={cm}
        className="absolute top-1.5 translate-x-1 font-mono text-tick text-band-ink-2 tabular-nums"
        style={{ left: `${cm * 28 - 1}px` }}
      >
        {cm}
      </span>,
    );
  }
  return (
    <div className="art-band-ruler relative h-7 overflow-hidden border-b border-band-line bg-band" aria-hidden="true">
      {marks}
    </div>
  );
}

export function CustomBand() {
  const [sel, setSel] = useState<EstSelection>(EST_DEFAULT);
  const result = estimate(sel);
  const waLink = useWaLink();

  return (
    <section className="art-band-grid relative bg-band text-band-ink" id="custom" aria-labelledby="custom-title">
      <BandRuler />
      <div className="wrap grid gap-10 py-section xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:items-start xl:gap-x-16">
        <motion.div
          className="grid content-start gap-5"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <p className="font-mono text-micro font-medium text-brass-2 uppercase">Custom builds</p>
          <h2 className="mt-3 font-display text-h2 text-balance" id="custom-title">
            Have a character in mind?
          </h2>
          <p className="max-w-measure text-lede text-band-ink-2 text-pretty">
            Send a screenshot, a sketch or a 3D file. I&apos;ll reply with a price, a
            size and a ready date, usually the same day.
          </p>
          <ul className="mt-2 grid list-none gap-3 border-t border-band-line p-0 pt-5">
            <li className="grid grid-cols-[4.6em_minmax(0,1fr)] items-baseline gap-4">
              <span className="font-mono text-micro text-brass-2 uppercase">Photo</span>
              <span>A clear front and side view helps the most.</span>
            </li>
            <li className="grid grid-cols-[4.6em_minmax(0,1fr)] items-baseline gap-4">
              <span className="font-mono text-micro text-brass-2 uppercase">Size</span>
              <span>Tell me the height you want, in centimetres.</span>
            </li>
            <li className="grid grid-cols-[4.6em_minmax(0,1fr)] items-baseline gap-4">
              <span className="font-mono text-micro text-brass-2 uppercase">File</span>
              <span>STL, 3MF and OBJ files all work.</span>
            </li>
          </ul>
        </motion.div>

        <motion.form
          className="grid min-w-0 gap-6 rounded-xl border border-band-line bg-band-2 p-card shadow-e4"
          aria-labelledby="est-title"
          onSubmit={(e) => e.preventDefault()}
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-title" id="est-title">
              Get a rough price
            </h3>
            <span className="font-mono text-micro text-band-ink-2 uppercase">Updates as you choose</span>
          </div>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3 p-0 font-mono text-micro text-band-ink-2 uppercase">What is it?</legend>
            <div className="relative flex flex-wrap gap-2">
              {EST_TYPE_OPTIONS.map((o) => (
                <RadioChip
                  key={o.value}
                  name="type"
                  id={`t-${o.value}`}
                  label={o.label}
                  checked={sel.type === o.value}
                  onChange={() => setSel((s) => ({ ...s, type: o.value as EstType }))}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3 p-0 font-mono text-micro text-band-ink-2 uppercase">Size</legend>
            <div className="relative flex flex-wrap gap-2">
              {EST_SIZE_OPTIONS.map((o) => (
                <RadioChip
                  key={o.value}
                  name="size"
                  id={`s-${o.value}`}
                  label={o.label}
                  hint={o.hint}
                  checked={sel.size === o.value}
                  onChange={() => setSel((s) => ({ ...s, size: o.value as EstSize }))}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3 p-0 font-mono text-micro text-band-ink-2 uppercase">Finish</legend>
            <div className="relative flex flex-wrap gap-2">
              {EST_FINISH_OPTIONS.map((o) => (
                <RadioChip
                  key={o.value}
                  name="finish"
                  id={`f-${o.value}`}
                  label={o.label}
                  hint={o.hint}
                  checked={sel.finish === o.value}
                  onChange={() =>
                    setSel((s) => ({ ...s, finish: o.value as EstFinish }))
                  }
                />
              ))}
            </div>
          </fieldset>

          <div className="grid gap-2 border-t border-dashed border-band-line pt-5">
            <p className="font-mono text-micro text-band-ink-2 uppercase" id="est-label">
              Likely price
            </p>
            <output className="font-display text-h2 leading-none tabular-nums" aria-labelledby="est-label">
              {result.priceRange}
            </output>
            <p className="text-band-ink-2">{result.daysLabel}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              className={btn({ variant: "cta" })}
              href={waLink(result.message)}
              target="_blank"
              rel="noopener"
            >
              <Icon name="i-wa" />
              Send this on WhatsApp
            </a>
          </div>

          <p className="text-mini text-band-ink-2">The final price comes after I see your reference.</p>
        </motion.form>
      </div>
    </section>
  );
}

/** A hidden radio with its label as the visible chip, so arrow keys move between options. */
function RadioChip({
  name,
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  name: string;
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    /*
     * The span is display:contents so the flex row still lays out the input and
     * label directly, but it scopes the sibling combinator: Tailwind's peer-*
     * compiles to `~`, so without this wrapper a later chip would light up when an
     * earlier radio in the same fieldset was checked.
     */
    <span className="contents">
      <input
        type="radio"
        name={name}
        id={id}
        checked={checked}
        onChange={onChange}
        className="peer absolute top-0 left-0 m-0 size-px opacity-0"
      />
      <label
        htmlFor={id}
        className="inline-flex min-h-13 cursor-pointer flex-col justify-center rounded-md border border-band-line px-4 py-2 text-ui transition-[background-color,border-color,color,transform] peer-not-checked:hover:border-band-ink-2 peer-not-checked:hover:bg-band active:translate-y-px peer-checked:border-band-ink peer-checked:bg-band-ink peer-checked:text-band peer-checked:[&_small]:text-inherit peer-checked:[&_small]:opacity-70 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus-on-dark"
      >
        {label}
        {hint ? (
          <small className="mt-1 font-mono text-micro text-band-ink-2 uppercase">
            {hint}
          </small>
        ) : null}
      </label>
    </span>
  );
}
