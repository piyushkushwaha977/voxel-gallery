import { FOOTER, IG_PROFILE, NAV_ITEMS } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="wrap">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-7 gap-y-1 border-t border-line pt-3 pb-7 text-[0.88rem] text-ink-3">
        <span>{FOOTER.copyright}</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center no-underline hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <a
            href={IG_PROFILE}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center no-underline hover:text-ink"
          >
            Instagram
          </a>
        </nav>
        <span>{FOOTER.disclaimer}</span>
      </div>
    </footer>
  );
}
