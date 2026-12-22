import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserButton } from "@clerk/nextjs";
import { AdminNav, AdminNavFallback } from "@/components/admin/admin-nav";
import { BrandLogo } from "@/components/layout/brand";
import { btn } from "@/lib/button";

export const metadata: Metadata = {
  title: "Admin · Voxel",
  robots: { index: false, follow: false },
};

/**
 * /admin — the content panel, for admins only. proxy.ts answers anyone else with
 * the site's 404 before this renders, and every read and action under it checks for
 * an admin again (lib/admin-data.ts, app/admin/actions.ts).
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <a
        className="absolute top-[-80px] left-3 z-100 rounded-md bg-ink px-4 py-3 font-semibold text-bg no-underline focus-visible:top-[calc(12px+env(safe-area-inset-top,0px))]"
        href="#main"
      >
        Skip to content
      </a>
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-line bg-bg/94 backdrop-blur-md backdrop-saturate-150">
        <div className="wrap flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 py-2">
          <Link
            className="inline-flex min-h-11 items-center gap-3 text-ink no-underline"
            href="/admin"
            aria-label="Voxel admin, overview"
          >
            <BrandLogo />
            <span className="font-mono text-micro text-ink-3 uppercase">Admin</span>
          </Link>
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/" className={btn({ variant: "ghost", size: "sm" })}>
              Back to the shop
            </Link>
            <UserButton
              appearance={{ elements: { userButtonTrigger: "size-11 justify-center rounded-md" } }}
            />
          </div>
        </div>
      </header>
      <main id="main" className="wrap grid gap-8 pt-8 pb-section">
        {children}
      </main>
    </>
  );
}
