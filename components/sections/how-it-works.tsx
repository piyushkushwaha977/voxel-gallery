"use client";

import { motion } from "motion/react";
import { reveal, revealChild, revealGroup, revealViewport } from "@/lib/motion";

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

export function HowItWorks() {
  return (
    <section className="section" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <motion.div
          className="section-head"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="eyebrow">How an order works</p>
            <h2 className="h2" id="how-title">
              From first message to your shelf in about ten days.
            </h2>
          </div>
          <p className="section-sub">
            Nothing gets printed until you&apos;ve agreed on the size, the finish and
            the price.
          </p>
        </motion.div>

        <motion.ol
          className="steps"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {STEPS.map((s, i) => (
            <motion.li
              key={s.day}
              className="step"
              /* --n grows the stack of layers one step at a time */
              style={{ "--n": i + 1 } as React.CSSProperties}
              variants={revealChild}
            >
              <div className="step-stack" aria-hidden="true">
                <span />
              </div>
              <p className="step-day">{s.day}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
