"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useAuth } from "@clerk/nextjs";
import { GENERAL_MSG, LOGIN_HREF, NAV_ITEMS } from "@/lib/site-config";
import { roleFromClaims } from "@/lib/roles";
import { useWaLink } from "@/components/contact-provider";
import { Icon, type IconName } from "@/components/icons";
import { BrandLogo } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { SearchTrigger, SiteSearch, openSearch } from "@/components/search/site-search";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/** The phone menu gives every row an icon; the desktop nav stays words only. */
const MENU_ICONS: Record<(typeof NAV_ITEMS)[number]["href"], IconName> = {
  "/explore": "i-compass",
  "/#shelf": "i-shelf",
};

/** A row of the phone menu: an icon on a tile, then the label. */
const MENU_ROW =
  "group flex w-full cursor-pointer items-center gap-4 border-0 border-t border-line bg-transparent px-0 py-2 text-left text-lede text-ink no-underline transition-colors hover:text-mat-ink";
const MENU_TILE =
  "grid size-10 shrink-0 place-items-center rounded-md bg-bg-2 text-ink-2 transition-colors group-hover:bg-mat group-hover:text-on-mat group-aria-[current=page]:bg-mat group-aria-[current=page]:text-on-mat";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => (href === pathname ? "page" : undefined);
  /* Not Clerk's <Show>: it renders nothing until Clerk has loaded, so "Log in" would
     blink out on every page load. Signed out is the default; the account button
     replaces it only once Clerk confirms a session. */
  const { isLoaded, isSignedIn, sessionClaims } = useAuth();
  const signedIn = isLoaded && isSignedIn;
  const isAdmin = signedIn && roleFromClaims(sessionClaims) === "admin";
  const waLink = useWaLink();
  /* Links only an account sees. The Admin link is a convenience read from the
     session token; proxy.ts and every admin action check the role for real. */
  const accountLinks: { href: string; label: string; icon: IconName }[] = [];
  if (signedIn) accountLinks.push({ href: "/wishlist", label: "Wishlist", icon: "i-heart" });
  if (isAdmin) accountLinks.push({ href: "/admin", label: "Admin", icon: "i-grid" });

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
        <nav className="hidden gap-1 nav:flex" aria-label="Main">
          {[...NAV_ITEMS, ...accountLinks].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current(item.href)}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-ui text-ink-2 no-underline transition-[background-color,color] hover:bg-bg-2 hover:text-ink active:bg-line aria-[current=page]:bg-bg-2 aria-[current=page]:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {/* On a phone the search icon takes the push to the right; from `sm` up the
            field fills the middle of the bar and centres itself in what is left. */}
        <SearchTrigger className="ml-auto" fieldClassName="mx-auto sm:max-nav:max-w-md nav:max-w-lg" />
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
        {signedIn ? (
          // in the bar at every width: the phone menu has no account row once signed in
          <UserButton appearance={{ elements: { userButtonTrigger: "size-11 justify-center rounded-md" } }}>
            {isAdmin && (
              <UserButton.MenuItems>
                <UserButton.Link
                  label="Admin panel"
                  labelIcon={<Icon name="i-grid" className="size-4" />}
                  href="/admin"
                />
              </UserButton.MenuItems>
            )}
          </UserButton>
        ) : (
          <Link
            href={LOGIN_HREF}
            aria-current={current(LOGIN_HREF)}
            className={cn(
              btn({ variant: "ghost", size: "sm" }),
              "aria-[current=page]:border-ink max-nav:hidden",
            )}
          >
            Log in
          </Link>
        )}
        {/* The label gives way where the search field needs the room. */}
        <a
          className={cn(btn({ size: "sm" }), "max-cta:px-3 sm:max-lg:px-3")}
          href={waLink(GENERAL_MSG)}
          target="_blank"
          rel="noopener"
          aria-label="Ask on WhatsApp"
        >
          <Icon name="i-wa" />
          <span className="max-cta:hidden sm:max-lg:hidden">WhatsApp</span>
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
          // from `sm` up the search field is already in the bar
          className={cn(MENU_ROW, "sm:hidden")}
        >
          <span className={MENU_TILE}>
            <Icon name="i-search" />
          </span>
          Search pieces
        </button>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current(item.href)}
            className={MENU_ROW}
          >
            <span className={MENU_TILE}>
              <Icon name={MENU_ICONS[item.href]} />
            </span>
            {item.label}
          </Link>
        ))}
        {accountLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current(item.href)}
            className={MENU_ROW}
          >
            <span className={MENU_TILE}>
              <Icon name={item.icon} />
            </span>
            {item.label}
          </Link>
        ))}
        {!signedIn && (
          <Link href={LOGIN_HREF} aria-current={current(LOGIN_HREF)} className={MENU_ROW}>
            <span className={MENU_TILE}>
              <Icon name="i-user" />
            </span>
            Log in
          </Link>
        )}
        <div className="flex items-center gap-4 border-t border-line pt-3">
          <span className={MENU_TILE}>
            <Icon name="i-contrast" />
          </span>
          <span className="flex-1 text-lede">Theme</span>
          <ThemeToggle />
        </div>
      </nav>
      <SiteSearch />
    </header>
  );
}
