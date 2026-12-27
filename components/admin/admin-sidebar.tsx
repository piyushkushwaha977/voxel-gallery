"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Icon, type IconName } from "@/components/icons";
import { BrandLogo } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";
import { AdminLink } from "./unsaved-guard";

/*
 * The admin's one navigation: a column down the left from `lg` up, and below that a
 * slim bar whose Menu button slides the same column in. Both draw <Links>, so a new
 * section is one line in ITEMS.
 */

const ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "i-grid" },
  { href: "/admin/products", label: "Products", icon: "i-shelf" },
  { href: "/admin/categories", label: "Categories and tags", icon: "i-filter" },
  { href: "/admin/hero", label: "Hero", icon: "i-photo" },
  { href: "/admin/storage", label: "Storage", icon: "i-storage" },
  { href: "/admin/users", label: "Users", icon: "i-user" },
  { href: "/admin/settings", label: "Settings", icon: "i-sliders" },
];

const LINK =
  "flex min-h-11 items-center gap-3 rounded-md px-3 text-ui text-ink-2 no-underline transition-[background-color,color] hover:not-aria-[current=page]:bg-bg-2 hover:text-ink active:bg-line aria-[current=page]:bg-mat aria-[current=page]:text-on-mat";

function isCurrent(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function Links({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Admin">
      <ul className="m-0 grid list-none gap-1 p-0">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <AdminLink
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              className={LINK}
            >
              <Icon name={item.icon} />
              {item.label}
            </AdminLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function CurrentLinks() {
  return <Links pathname={usePathname()} />;
}

/** The edit page's path is only known per request, so the links prerender unmarked. */
function NavLinks() {
  return (
    <Suspense fallback={<Links pathname={null} />}>
      <CurrentLinks />
    </Suspense>
  );
}

function AdminBrand() {
  return (
    <AdminLink
      className="inline-flex min-h-11 items-center gap-3 text-ink no-underline"
      href="/admin"
      aria-label="Voxel admin, overview"
    >
      <BrandLogo />
      <span className="font-mono text-micro text-ink-3 uppercase">Admin</span>
    </AdminLink>
  );
}

function BackToShop() {
  return (
    <AdminLink href="/" className={LINK}>
      <Icon name="i-arrow" className="rotate-180" />
      Back to the shop
    </AdminLink>
  );
}

function Account() {
  return (
    <UserButton appearance={{ elements: { userButtonTrigger: "size-11 justify-center rounded-md" } }} />
  );
}

/** From `lg` up: the full-height column, which stays put while the page scrolls. */
export function AdminSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-r border-line bg-surface p-4 lg:flex">
      <div className="px-3">
        <AdminBrand />
      </div>
      <NavLinks />
      <div className="mt-auto grid gap-3 border-t border-line pt-4">
        <BackToShop />
        <div className="flex items-center justify-between px-3">
          <Account />
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}

/**
 * Below `lg`: the bar and its slide-in panel. The account button sits in the bar, not
 * the panel: its own menu opens outside the panel, which would trap the focus away
 * from it.
 */
export function AdminTopBar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-line bg-bg/94 backdrop-blur-md backdrop-saturate-150 lg:hidden">
      <div className="wrap flex min-h-16 items-center gap-3">
        <AdminBrand />
        <div className="ml-auto flex items-center gap-3">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button type="button" className={btn({ variant: "ghost", size: "sm" })}>
                Menu
              </button>
            </DialogTrigger>
            <DialogPortal>
              <DialogOverlay className="bg-scrim" />
              <DialogPrimitive.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto border-r border-line bg-surface p-4 pt-[max(--spacing(4),env(safe-area-inset-top,0px))] text-ink shadow-e4 duration-240 outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a")) setOpen(false);
                }}
              >
                <div className="flex items-center justify-between gap-3 pl-3">
                  <DialogTitle className="font-mono text-micro text-ink-3 uppercase">Menu</DialogTitle>
                  <DialogClose asChild>
                    <button
                      type="button"
                      aria-label="Close the menu"
                      className={cn(btn({ variant: "ghost", size: "sm" }), "size-11 px-0")}
                    >
                      <Icon name="i-close" />
                    </button>
                  </DialogClose>
                </div>
                <NavLinks />
                <div className="mt-auto grid gap-3 border-t border-line pt-4">
                  <BackToShop />
                  <div className="flex items-center justify-between px-3 text-ui text-ink-2">
                    Theme
                    <ThemeToggle />
                  </div>
                </div>
              </DialogPrimitive.Content>
            </DialogPortal>
          </Dialog>
          <Account />
        </div>
      </div>
    </header>
  );
}
