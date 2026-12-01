"use client";

import { useEffect, useState } from "react";
import { GENERAL_MSG, NAV_ITEMS } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { BrandLogo } from "./brand";
import { ThemeToggle } from "./theme-toggle";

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
    <header className={scrolled ? "site-head is-scrolled" : "site-head"}>
      <div className="wrap head-row">
        <a className="brand" href="#top" aria-label="Voxel home">
          <BrandLogo />
        </a>
        <nav className="nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mnav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <ThemeToggle />
        <a
          className="btn btn-primary btn-sm head-cta"
          href={waLink(GENERAL_MSG)}
          target="_blank"
          rel="noopener"
          aria-label="Ask on WhatsApp"
        >
          <Icon name="i-wa" />
          <span className="label">WhatsApp</span>
        </a>
      </div>
      <nav
        className="mnav wrap"
        id="mnav"
        aria-label="Sections"
        hidden={!menuOpen}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
        }}
      >
        {NAV_ITEMS.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
