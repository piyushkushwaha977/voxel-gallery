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
import { reveal, revealViewport } from "@/lib/motion";
import { Icon } from "@/components/icons";

/** A steel rule across the top of the band, numbered every 5 cm. */
function BandRuler() {
  const marks = [];
  for (let cm = 0; cm <= 100; cm += 5) {
    marks.push(
      <span key={cm} style={{ left: `${(cm / 5) * 140 - 1}px` }}>
        {cm}
      </span>,
    );
  }
  return (
    <div className="band-ruler" aria-hidden="true">
      {marks}
    </div>
  );
}

export function CustomBand() {
  const [sel, setSel] = useState<EstSelection>(EST_DEFAULT);
  const result = estimate(sel);

  return (
    <section className="band" id="custom" aria-labelledby="custom-title">
      <BandRuler />
      <div className="wrap band-inner">
        <motion.div
          className="band-copy"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <p className="eyebrow">Custom builds</p>
          <h2 className="h2" id="custom-title">
            Have a character in mind?
          </h2>
          <p className="band-lede">
            Send a screenshot, a sketch or a 3D file. I&apos;ll reply with a price, a
            size and a ready date, usually the same day.
          </p>
          <ul className="send-list">
            <li>
              <span className="k">Photo</span>
              <span>A clear front and side view helps the most.</span>
            </li>
            <li>
              <span className="k">Size</span>
              <span>Tell me the height you want, in centimetres.</span>
            </li>
            <li>
              <span className="k">File</span>
              <span>STL, 3MF and OBJ files all work.</span>
            </li>
          </ul>
        </motion.div>

        <motion.form
          className="est"
          aria-labelledby="est-title"
          onSubmit={(e) => e.preventDefault()}
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div className="est-head">
            <h3 className="est-title" id="est-title">
              Get a rough price
            </h3>
            <span className="mono est-tag">Updates as you choose</span>
          </div>

          <fieldset className="seg">
            <legend>What is it?</legend>
            <div className="seg-opts">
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

          <fieldset className="seg">
            <legend>Size</legend>
            <div className="seg-opts">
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

          <fieldset className="seg">
            <legend>Finish</legend>
            <div className="seg-opts">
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

          <div className="est-out">
            <p className="est-label" id="est-label">
              Likely price
            </p>
            <output className="est-price" aria-labelledby="est-label">
              {result.priceRange}
            </output>
            <p className="est-days">{result.daysLabel}</p>
          </div>

          <div className="est-actions">
            <a
              className="btn btn-cta"
              href={result.waHref}
              target="_blank"
              rel="noopener"
            >
              <Icon name="i-wa" />
              Send this on WhatsApp
            </a>
          </div>

          <p className="est-fine">The final price comes after I see your reference.</p>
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
    <>
      <input
        type="radio"
        name={name}
        id={id}
        checked={checked}
        onChange={onChange}
      />
      <label htmlFor={id}>
        {label}
        {hint ? <small>{hint}</small> : null}
      </label>
    </>
  );
}
