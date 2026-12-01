"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { CONTACT, GENERAL_MSG, instagramDmUrl } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { reveal, revealViewport } from "@/lib/motion";
import { useIsTouch } from "@/hooks/use-media-query";
import { useCopy } from "@/hooks/use-copy";
import { Icon } from "@/components/icons";
import { Wordmark } from "@/components/layout/brand";

export function Closing() {
  const isTouch = useIsTouch();
  const copy = useCopy();
  const emailRef = useRef<HTMLAnchorElement>(null);

  return (
    <section className="closing" id="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <motion.div
          className="closing-grid"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="eyebrow">Start an order</p>
            <h2 className="h2" id="closing-title">
              Want one on your shelf?
            </h2>
          </div>
          <div className="closing-side">
            <p className="section-sub">
              Message me about a piece from the shelf or your own idea. I&apos;ll
              reply with a price and a ready date.
            </p>
            <div className="closing-actions">
              <a
                className="btn btn-primary"
                href={waLink(GENERAL_MSG)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask on WhatsApp
              </a>
              <a
                className="btn btn-ghost"
                href={instagramDmUrl(isTouch)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-ig" />
                Instagram
              </a>
              <span className="email-chip">
                <a
                  className="email-text"
                  ref={emailRef}
                  href={`mailto:${CONTACT.email}`}
                >
                  {CONTACT.email}
                </a>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => void copy(CONTACT.email, emailRef.current)}
                >
                  Copy
                </button>
              </span>
            </div>
          </div>
        </motion.div>
        <Wordmark />
      </div>
    </section>
  );
}
