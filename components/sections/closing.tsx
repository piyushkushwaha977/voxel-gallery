"use client";

import { motion } from "motion/react";
import { instagramDmUrl } from "@/lib/format";
import { GENERAL_MSG } from "@/lib/site-config";
import { useContact, useWaLink } from "@/components/contact-provider";
import { reveal, revealViewport } from "@/lib/motion";
import { useIsTouch } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";
import { CopyField } from "@/components/copy-field";
import { Wordmark } from "@/components/layout/brand";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export function Closing() {
  const isTouch = useIsTouch();
  const waLink = useWaLink();
  const { instagram } = useContact();

  return (
    <section className="pt-section" id="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <motion.div
          className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="font-mono text-micro font-medium text-brass uppercase">Start an order</p>
            <h2 className="mt-3 font-display text-h2 text-balance" id="closing-title">
              Want one on your shelf?
            </h2>
          </div>
          <div className="grid gap-5">
            <p className="max-w-measure text-ink-2 text-pretty">
              Message me about a piece from the shelf or your own idea. I&apos;ll
              reply with a price and a ready date.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                className={cn(btn(), "max-sm:flex-auto")}
                href={waLink(GENERAL_MSG)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask on WhatsApp
              </a>
              <a
                className={cn(btn({ variant: "ghost" }), "max-sm:flex-auto")}
                href={instagramDmUrl(instagram, isTouch)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-ig" />
                Instagram
              </a>
              <CopyField />
            </div>
          </div>
        </motion.div>
        <Wordmark />
      </div>
    </section>
  );
}
