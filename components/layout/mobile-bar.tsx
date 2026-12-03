"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT, GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { useCopy } from "@/hooks/use-copy";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * A phone-only CTA bar that slides up once the hero's own buttons have scrolled away,
 * and hides again over the closing section, where the same buttons are on screen.
 */
export function MobileBar() {
  const [on, setOn] = useState(false);
  const copy = useCopy();
  const seen = useRef({ heroCtas: true, closing: false });

  useEffect(() => {
    const heroCtas = document.getElementById("hero-ctas");
    const closing = document.getElementById("closing");
    if (!heroCtas || !closing || typeof IntersectionObserver === "undefined") return;

    const sync = () => {
      const past = heroCtas.getBoundingClientRect().bottom < 0;
      setOn(!seen.current.heroCtas && past && !seen.current.closing);
    };

    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.target === heroCtas) seen.current.heroCtas = en.isIntersecting;
        else seen.current.closing = en.isIntersecting;
      }
      sync();
    });
    io.observe(heroCtas);
    io.observe(closing);

    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex translate-y-[110%] gap-2.5 border-t border-line bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pl-[max(16px,env(safe-area-inset-left,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] backdrop-blur-[12px] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] nav:hidden",
        on && "translate-y-0",
      )}
      inert={!on}
    >
      <a
        className={cn(btn(), "flex-1")}
        href={waLink(GENERAL_MSG)}
        target="_blank"
        rel="noopener"
      >
        <Icon name="i-wa" />
        Ask on WhatsApp
      </a>
      <button
        className={cn(btn({ variant: "ghost" }), "max-xs:hidden")}
        type="button"
        onClick={() => void copy(CONTACT.email)}
      >
        Copy email
      </button>
    </div>
  );
}
