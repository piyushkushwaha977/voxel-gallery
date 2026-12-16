"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GENERAL_MSG, NAV_ITEMS } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { BrandLogo } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { SearchTrigger, SiteSearch, openSearch } from "@/components/search/site-search";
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
        "sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-transparent bg-bg/94 backdrop-blur-md backdrop-saturate-150 transition-[border-color]",
        scrolled && "border-b-line",
      )}
    >
      {/* Three mutually exclusive ranges: overlapping max-* variants would race. */}
      <div className="wrap flex min-h-16 items-center max-xs:gap-2 xs:max-cta:gap-3 cta:gap-4">
        <Link
          className="inline-flex min-h-11 items-center text-ink no-underline"
          href="/"
          aria-label="Voxel home"
        >
          <BrandLogo />
        </Link>
        <nav className="ml-auto hidden gap-0.5 nav:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-ui text-ink-2 no-underline transition-[background-color,color] hover:bg-bg-2 hover:text-ink active:bg-line"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {/* Below `nav` the search icon takes the push to the right; the theme toggle
            moves into the menu there, so four controls still fit at 320px. */}
        <SearchTrigger className="max-nav:ml-auto" />
        <button
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line-2 bg-transparent text-ui transition-[border-color,background-color,transform] hover:border-ink hover:bg-bg-2 active:translate-y-px max-xs:px-3 xs:px-4 nav:hidden"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mnav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <ThemeToggle className="max-nav:hidden" />
        <a
          className={cn(btn({ size: "sm" }), "max-cta:px-3 nav:max-lg:px-3")}
          href={waLink(GENERAL_MSG)}
          target="_blank"
          rel="noopener"
          aria-label="Ask on WhatsApp"
        >
          <Icon name="i-wa" />
          <span className="max-cta:hidden nav:max-lg:hidden">WhatsApp</span>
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
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setMenuOpen(false);
            openSearch();
          }}
          className="flex w-full cursor-pointer items-center gap-3 border-0 border-t border-line bg-transparent px-0 py-3 text-left text-lede text-ink transition-colors hover:text-mat-ink"
        >
          <Icon name="i-search" />
          Search pieces
        </button>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block border-t border-line py-3 text-lede no-underline transition-colors hover:text-mat-ink"
          >
            {item.label}
          </Link>
        ))}
        <div className="flex items-center justify-between border-t border-line pt-3">
          <span className="text-lede">Theme</span>
          <ThemeToggle />
        </div>
      </nav>
      <SiteSearch />
    </header>
  );
}
