"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT, GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { useCopy } from "@/hooks/use-copy";
import { Icon } from "@/components/icons";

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
    <div className={on ? "mbar is-on" : "mbar"} inert={!on}>
      <a
        className="btn btn-primary"
        href={waLink(GENERAL_MSG)}
        target="_blank"
        rel="noopener"
      >
        <Icon name="i-wa" />
        Ask on WhatsApp
      </a>
      <button
        className="btn btn-ghost copy-email"
        type="button"
        onClick={() => void copy(CONTACT.email)}
      >
        Copy email
      </button>
    </div>
  );
}
