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
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export function Closing() {
  const isTouch = useIsTouch();
  const copy = useCopy();
  const emailRef = useRef<HTMLAnchorElement>(null);

  return (
    <section className="pt-[clamp(64px,8vw,120px)]" id="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <motion.div
          className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="font-mono text-micro font-medium font-stretch-[87.5%] tracking-[0.09em] text-brass uppercase">Start an order</p>
            <h2 className="mt-3 font-display text-h2 leading-[1.02] font-[780] font-stretch-106% tracking-[-0.04em] text-balance" id="closing-title">
              Want one on your shelf?
            </h2>
          </div>
          <div className="grid gap-5">
            <p className="max-w-[46ch] text-ink-2 text-pretty">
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
                href={instagramDmUrl(isTouch)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-ig" />
                Instagram
              </a>
              <span className="inline-flex max-w-full min-h-12.5 items-center gap-1.5 rounded-md border border-dashed border-line-2 pr-1.5 pl-4 font-mono text-[0.8rem] font-stretch-[87.5%] tracking-[0.01em]">
                <a
                  className="inline-block overflow-hidden leading-10 text-ellipsis whitespace-nowrap no-underline"
                  ref={emailRef}
                  href={`mailto:${CONTACT.email}`}
                >
                  {CONTACT.email}
                </a>
                <button
                  type="button"
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border-0 bg-bg-2 px-3 font-body text-[0.86rem] font-semibold hover:bg-line"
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
