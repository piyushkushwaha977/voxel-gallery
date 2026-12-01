import { FOOTER, IG_PROFILE, NAV_ITEMS } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="wrap">
      <div className="foot">
        <span>{FOOTER.copyright}</span>
        <nav aria-label="Footer">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
          <a href={IG_PROFILE} target="_blank" rel="noopener">
            Instagram
          </a>
        </nav>
        <span>{FOOTER.disclaimer}</span>
      </div>
    </footer>
  );
}
