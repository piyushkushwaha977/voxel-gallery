import Link from "next/link";
import { FOOTER, FOOTER_LINKS, IG_PROFILE } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="wrap">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-line pt-3 pb-8 text-mini text-ink-3">
        <span>{FOOTER.copyright}</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center no-underline transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={IG_PROFILE}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center no-underline transition-colors hover:text-ink"
          >
            Instagram
          </a>
        </nav>
        <span>{FOOTER.disclaimer}</span>
      </div>
    </footer>
  );
}
