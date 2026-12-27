import type { Metadata } from "next";
import { AdminSidebar, AdminTopBar } from "@/components/admin/admin-sidebar";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";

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
    <UnsavedGuard>
      <a
        className="absolute top-[-80px] left-3 z-100 rounded-md bg-ink px-4 py-3 font-semibold text-bg no-underline focus-visible:top-[calc(12px+env(safe-area-inset-top,0px))]"
        href="#main"
      >
        Skip to content
      </a>
      <AdminTopBar />
      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <AdminSidebar />
        <main id="main" className="wrap grid w-full content-start gap-8 pt-8 pb-section">
          {children}
        </main>
      </div>
    </UnsavedGuard>
  );
}
