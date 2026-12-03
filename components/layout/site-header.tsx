"use client";

import { useEffect, useState } from "react";
import { GENERAL_MSG, NAV_ITEMS } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { BrandLogo } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  /* The border appears as soon as the page moves, so the bar separates from the grid. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-transparent bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] backdrop-blur-[14px] backdrop-saturate-[1.3] transition-[border-color] duration-200",
        scrolled && "border-b-line",
      )}
    >
      {/* Three mutually exclusive ranges: overlapping max-* variants would race. */}
      <div className="wrap flex min-h-[66px] items-center max-xs:gap-1.5 xs:max-cta:gap-2.5 cta:gap-4">
        <a
          className="inline-flex min-h-11 items-center text-ink no-underline"
          href="#top"
          aria-label="Voxel home"
        >
          <BrandLogo />
        </a>
        <nav className="ml-auto hidden gap-0.5 nav:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm px-3 py-[9px] text-[0.95rem] text-ink-2 no-underline hover:bg-bg-2 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          className="ml-auto inline-flex min-h-10.5 cursor-pointer items-center gap-2 rounded-md border border-line-2 bg-transparent text-[0.94rem] max-xs:px-2.5 xs:px-3.5 nav:hidden"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mnav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <ThemeToggle />
        <a
          className={cn(btn({ size: "sm" }), "max-xs:px-2.5 xs:max-cta:px-3")}
          href={waLink(GENERAL_MSG)}
          target="_blank"
          rel="noopener"
          aria-label="Ask on WhatsApp"
        >
          <Icon name="i-wa" />
          <span className="max-cta:hidden">WhatsApp</span>
        </a>
      </div>
      <nav
        className="wrap pt-1 pb-3 nav:hidden"
        id="mnav"
        aria-label="Sections"
        hidden={!menuOpen}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
        }}
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="block border-t border-line py-3.5 text-[1.05rem] no-underline"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
