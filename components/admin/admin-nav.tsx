"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/hero", label: "Hero" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/settings", label: "Settings" },
] as const;

const LINK =
  "inline-flex min-h-11 items-center rounded-md px-3 text-ui text-ink-2 no-underline transition-[background-color,color] hover:bg-bg-2 hover:text-ink active:bg-line aria-[current=page]:bg-bg-2 aria-[current=page]:text-ink";

function isCurrent(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function Links({ pathname }: { pathname: string | null }) {
  return (
    <nav className="flex flex-wrap gap-1" aria-label="Admin">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
          className={LINK}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** The admin's sections, marking the one on screen. */
export function AdminNav() {
  return <Links pathname={usePathname()} />;
}

/** The same links before the path is known (the layout's Suspense fallback). */
export function AdminNavFallback() {
  return <Links pathname={null} />;
}
