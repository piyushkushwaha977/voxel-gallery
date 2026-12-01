"use client";

import { motion } from "motion/react";
import { reveal, revealViewport } from "@/lib/motion";

const QA = [
  {
    q: "Can you make something that isn't on the shelf?",
    a: "Yes, most orders are custom. Send a picture of the character or object, the height you want and the finish. If you already have an STL or 3MF file, even better.",
  },
  {
    q: "What's the difference between raw, primed and hand-painted?",
    a: "Raw comes straight off the printer in one colour of plastic, with faint layer lines. Primed is sanded and sprayed in one matte tone, which shows off the shape. Hand-painted is primed, then painted in full colour and sealed, so it takes the longest.",
  },
  {
    q: "How long does an order take?",
    a: "Keychains take 2 to 3 days. Most figures, lamps and frames take 7 to 14 days, depending on size and paint. You get a ready date before anything is printed.",
  },
  {
    q: "Can I get a piece in a different size?",
    a: "Most pieces scale from about 8 cm to 40 cm. Bigger prints use more material and take longer, so the price changes with the size.",
  },
  {
    q: "How do I pay and get my order?",
    a: "We sort out payment and delivery in the same chat once you've approved the details. You can collect it, or I'll pack it and send it by courier.",
  },
  {
    q: "How strong are the prints?",
    a: "They're made for display and light handling. Keep them out of direct sun and away from heat, because PLA starts to soften at around 55 °C. Thin parts like blades and wing tips are the most delicate.",
  },
];

const MAKER_SPECS = [
  ["Printers", "FDM and resin"],
  ["Finest layer", "0.05 mm"],
  ["Paint", "Acrylics, sealed with varnish"],
  ["Replies", "Usually the same day"],
];

export function Faq() {
  return (
    <section className="section section--alt" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <p className="eyebrow">Questions</p>
          <h2 className="h2" id="faq-title">
            Good to know before you order.
          </h2>
          <aside className="maker" aria-label="About the maker">
            <p className="maker-title">One maker, one desk.</p>
            <p>
              I design, print and finish every piece myself. If a print comes out
              wrong, I print it again before it ever reaches you.
            </p>
            <dl className="maker-specs">
              {MAKER_SPECS.map(([term, value]) => (
                <div key={term} style={{ display: "contents" }}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </motion.div>

        <motion.div
          className="qa-list"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {/*
            Plain <details>, as the original has. Every answer stays in the document,
            so find-in-page and search engines see all of them, and the browser hides
            the closed ones from assistive tech for free. `open` is a constant per
            item, so React never rewrites it and the panels stay uncontrolled.
          */}
          {QA.map((item, i) => (
            <details className="qa" key={item.q} open={i === 0}>
              <summary>
                {item.q}
                <span className="pm" aria-hidden="true" />
              </summary>
              <div className="qa-body">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
