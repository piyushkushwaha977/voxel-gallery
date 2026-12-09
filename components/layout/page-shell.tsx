import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

/**
 * Header, skip link and footer around an inner page (explore, a product). The home
 * page builds its own, because it also carries the sheet and the phone CTA bar.
 */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        className="absolute top-[-80px] left-3 z-100 rounded-md bg-ink px-4 py-3 font-semibold text-bg no-underline focus-visible:top-[calc(12px+env(safe-area-inset-top,0px))]"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
