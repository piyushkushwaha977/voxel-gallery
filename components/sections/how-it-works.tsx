"use client";

import { motion } from "motion/react";
import { reveal, revealChild, revealGroup, revealViewport } from "@/lib/motion";

/* Which piece's filament each step is drawn in: warm to cool as the order goes on. */
const STEP_PIECES = [0, 2, 5, 1];

const STEPS = [
  {
    day: "Day 0",
    title: "Message me",
    body: "Pick a piece from the shelf, or send your reference on WhatsApp, Instagram or email.",
  },
  {
    day: "Day 1",
    title: "Agree on the details",
    body: "I confirm the size, finish, price and a ready date before anything is printed.",
  },
  {
    day: "Days 2 to 9",
    title: "Printed and finished",
    body: "Printing, cleaning, sanding and painting. You get progress photos along the way.",
  },
  {
    day: "Day 10",
    title: "On your shelf",
    body: "Collect it in person, or I pack it carefully and send it by courier.",
  },
];

export function HowItWorks({
  accents,
}: {
  /** The hero pieces' colours, in rotation order. */
  accents: string[];
}) {
  return (
    <section className="border-y border-line bg-bg-2 py-section" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <motion.div
          className="mb-block grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="font-mono text-micro font-medium text-brass uppercase">How an order works</p>
            <h2 className="mt-3 font-display text-h2 text-balance" id="how-title">
              From first message to your shelf in about ten days.
            </h2>
          </div>
          <p className="max-w-measure text-ink-2 text-pretty">
            Nothing gets printed until you&apos;ve agreed on the size, the finish and
            the price.
          </p>
        </motion.div>

        <motion.ol
          className="m-0 grid list-none grid-cols-1 gap-8 p-0 lg:grid-cols-4 lg:gap-8"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {STEPS.map((s, i) => (
            <motion.li
              key={s.day}
              className="grid content-start gap-3"
              /* --n grows the stack of layers one step at a time; each step is
                 printed in a different piece's filament */
              style={
                {
                  "--n": i + 1,
                  "--piece": accents[STEP_PIECES[i]],
                } as React.CSSProperties
              }
              variants={revealChild}
            >
              {/* the piece growing on the plate: one more band of layers per step */}
              <div className="mb-2 flex h-10 items-end border-b border-line-2" aria-hidden="true">
                <span className="block h-[calc(var(--n)*8px)] w-full bg-[repeating-linear-gradient(to_bottom,var(--piece)_0_3px,transparent_3px_4px)]" />
              </div>
              <p className="font-mono text-micro text-brass uppercase">{s.day}</p>
              <h3 className="font-display text-title">
                {s.title}
              </h3>
              <p className="max-w-measure-short text-ink-2">{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
