"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { sqSrc, type Product } from "@/lib/products";
import { useCatalog } from "@/components/catalog-provider";
import { categoryCovers, exploreHref, productHref } from "@/lib/catalog";
import { searchCategories, searchProducts } from "@/lib/search";
import { formatPrice } from "@/lib/format";
import { useWaLink } from "@/components/contact-provider";
import { GENERAL_MSG } from "@/lib/site-config";
import { useRecentSearches } from "@/hooks/use-recent-searches";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/*
 * The site-wide search: a button in the header (an icon on a phone, a field-shaped
 * button from `sm` up) opens this panel. Full screen on a phone, a
 * floating panel above that. It suggests as you type: pieces with their photo and
 * price, matching categories, and a last row that opens every result on /explore.
 * With nothing typed it offers recent searches, plain-language starting points and
 * the categories as pictures.
 *
 * Anything can open it with openSearch(); "/" and Ctrl/Cmd+K open it too.
 */

const OPEN_EVENT = "voxel:open-search";

export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const MAX_PRODUCTS = 6;

type Option = {
  key: string;
  href: string;
  /** What to remember as a recent search when this is chosen. */
  remember?: string;
};

/** What the header field cycles through: each one finds something on the shelf. */
const TEASERS = ["dragons", "action figures", "lamps", "keychains", "gifts", "wall frames"];
const TEASER_MS = 2600;

/**
 * A thin rule in the current piece's colour along the bottom of a search field,
 * drawn in by the caller's hover or focus variant. The accent tints rules, never
 * text, so it needs no contrast tuning.
 */
const ACCENT_RULE =
  "after:pointer-events-none after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-stage-accent after:transition-transform after:duration-240 after:content-['']";

/** The search icon on a small block of the site's mat colour, shared with the panel. */
const ICON_TILE = "grid shrink-0 place-items-center rounded-sm bg-mat text-on-mat";

/**
 * Header trigger. An icon on a phone; a field-shaped button from `sm` up that
 * suggests what to look for. `fieldClassName` places the field in the header row.
 */
export function SearchTrigger({
  className,
  fieldClassName,
}: {
  className?: string;
  fieldClassName?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [teaser, setTeaser] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setTeaser((i) => (i + 1) % TEASERS.length), TEASER_MS);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Search pieces"
        title="Search pieces"
        onClick={openSearch}
        className={cn(
          "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-line bg-bg-2 p-0 text-ink transition-[border-color,background-color,transform] hover:border-ink active:translate-y-px sm:hidden",
          className,
        )}
      >
        <Icon name="i-search" />
      </button>
      <button
        type="button"
        aria-haspopup="dialog"
        // a fixed name: the line below changes every few seconds
        aria-label="Search pieces"
        onClick={openSearch}
        className={cn(
          "group relative hidden min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md border border-line bg-bg-2 py-1 pr-2 pl-1 text-left text-ui transition-[border-color,background-color,box-shadow,transform] hover:border-line-2 hover:bg-surface hover:shadow-e1 active:translate-y-px sm:flex",
          ACCENT_RULE,
          "hover:after:scale-x-100 focus-visible:after:scale-x-100",
          fieldClassName,
        )}
      >
        <span className={cn(ICON_TILE, "size-9")}>
          <Icon name="i-search" />
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-1 overflow-hidden" aria-hidden="true">
          <span className="text-ink-3">Search</span>
          {reduced ? (
            <span className="truncate text-ink-2">pieces</span>
          ) : (
            // keyed, so each word rises in from below the line
            <span key={teaser} className="truncate font-medium text-ink-2 motion-safe:animate-sheet-up">
              {TEASERS[teaser]}
            </span>
          )}
        </span>
        <kbd className="rounded-sm border border-line-2 bg-surface px-2 font-mono text-micro text-ink-3 transition-colors group-hover:border-ink-3 max-nav:hidden">
          /
        </kbd>
      </button>
    </>
  );
}

/** Is focus in something the visitor is typing into? Then "/" is just a slash. */
function typingIn(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}

export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const waLink = useWaLink();
  const { recent, remember, clear } = useRecentSearches();

  useEffect(() => {
    const show = () => {
      // On /explore, start from what is already being searched for.
      const current = new URLSearchParams(window.location.search).get("q");
      setQ(window.location.pathname === "/explore" && current ? current : "");
      setActive(-1);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      const slash = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !typingIn(e.target);
      if (cmdK || slash) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const query = q.trim();
  const { products: catalog, categories, shortcuts } = useCatalog();
  const products = useMemo(() => searchProducts(catalog, query), [catalog, query]);
  const cats = useMemo(() => searchCategories(query, categories), [query, categories]);
  const covers = useMemo(() => categoryCovers(catalog, categories), [catalog, categories]);
  const shown = products.slice(0, MAX_PRODUCTS);

  // The flat list the arrow keys walk, in the order the sections render.
  const options: Option[] = query
    ? [
        ...shown.map((p) => ({ key: `p-${p.id}`, href: productHref(p), remember: query })),
        ...cats.map((c) => ({ key: `c-${c.id}`, href: exploreHref({ cat: c.id }), remember: query })),
        ...(products.length
          ? [{ key: "all", href: exploreHref({ q: query }), remember: query }]
          : shortcuts.map((it) => ({ key: `i-${it.id}`, href: exploreHref(it.filter) }))),
      ]
    : [
        ...recent.map((r) => ({ key: `r-${r}`, href: exploreHref({ q: r }), remember: r })),
        ...shortcuts.map((it) => ({ key: `i-${it.id}`, href: exploreHref(it.filter) })),
        ...covers.map((c) => ({ key: `c-${c.id}`, href: exploreHref({ cat: c.id }) })),
      ];
  const indexOf = (key: string) => options.findIndex((o) => o.key === key);
  const activeKey = options[active]?.key;
  const optId = (key: string) => `search-opt-${key.replace(/[^a-z0-9-]/gi, "_")}`;

  useEffect(() => {
    if (!activeKey) return;
    document.getElementById(optId(activeKey))?.scrollIntoView({ block: "nearest" });
  }, [activeKey]);

  const go = (opt: Option) => {
    if (opt.remember) remember(opt.remember);
    setOpen(false);
    router.push(opt.href);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (options[active]) return go(options[active]);
    if (!query) return;
    go({ key: "submit", href: exploreHref({ q: query }), remember: query });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!options.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    }
  };

  /** Props every suggestion shares: a link that also works as a listbox option. */
  const optProps = (key: string) => {
    const opt = options[indexOf(key)];
    return {
      id: optId(key),
      href: opt.href,
      role: "option" as const,
      tabIndex: -1,
      "aria-selected": activeKey === key,
      onMouseMove: () => setActive(indexOf(key)),
      onClick: (e: React.MouseEvent) => {
        // let a modified click open a tab as links normally do
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        go(opt);
      },
    };
  };

  const ROW =
    "flex min-h-13 items-center gap-3 rounded-md px-3 py-2 text-ink no-underline transition-colors aria-selected:bg-bg-2 hover:bg-bg-2";
  const HEADING = "px-3 pt-4 pb-2 font-mono text-micro text-ink-3 uppercase";
  const PILL =
    "inline-flex min-h-11 items-center gap-2 rounded-md border border-line-2 px-4 text-ui text-ink no-underline transition-[border-color,background-color] hover:border-ink aria-selected:border-ink aria-selected:bg-bg-2";

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-80 bg-scrim backdrop-blur-xs motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            const input = document.getElementById("site-search-input") as HTMLInputElement | null;
            input?.focus();
            input?.select();
          }}
          className="fixed z-81 flex flex-col overflow-hidden bg-surface text-ink shadow-e4 motion-safe:data-[state=open]:animate-fade-in max-sm:inset-0 max-sm:h-dvh max-sm:pt-[env(safe-area-inset-top,0px)] sm:top-[10vh] sm:left-1/2 sm:max-h-[80vh] sm:w-[min(640px,calc(100vw-32px))] sm:-translate-x-1/2 sm:rounded-xl sm:border sm:border-line"
        >
          <Dialog.Title className="sr-only">Search pieces</Dialog.Title>
          <form
            role="search"
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-b border-line p-3"
          >
            {/* Opening the panel focuses the field, so its rule draws in as it opens. */}
            <div
              className={cn(
                "relative flex min-h-13 flex-1 items-center rounded-md border border-line bg-bg-2 transition-[border-color,background-color] focus-within:border-ink focus-within:bg-surface",
                ACCENT_RULE,
                "focus-within:after:scale-x-100",
              )}
            >
              <span className={cn(ICON_TILE, "pointer-events-none absolute left-1 size-11")}>
                <Icon name="i-search" />
              </span>
              <input
                id="site-search-input"
                type="search"
                role="combobox"
                aria-label="Search pieces"
                aria-expanded={options.length > 0}
                aria-controls="site-search-list"
                aria-autocomplete="list"
                aria-activedescendant={activeKey ? optId(activeKey) : undefined}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="search"
                placeholder="Figures, lamps, gifts…"
                value={q}
                maxLength={60}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(-1);
                }}
                onKeyDown={onKeyDown}
                className="min-h-13 w-full min-w-0 appearance-none rounded-md border-0 bg-transparent py-0 pr-12 pl-16 text-body text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQ("");
                    setActive(-1);
                    document.getElementById("site-search-input")?.focus();
                  }}
                  className="absolute right-1 grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-ink-2 transition-colors hover:text-ink active:translate-y-px"
                >
                  <Icon name="i-close" className="size-4" />
                </button>
              )}
            </div>
            <Dialog.Close
              className={cn(btn({ variant: "ghost", size: "sm" }), "shrink-0 px-3")}
            >
              <span className="sm:hidden">Cancel</span>
              <span className="max-sm:hidden">Esc</span>
            </Dialog.Close>
          </form>

          <div
            id="site-search-list"
            role="listbox"
            aria-label={query ? `Suggestions for ${query}` : "Suggestions"}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-[calc(16px+env(safe-area-inset-bottom,0px))]"
          >
            {query ? (
              <>
                {shown.length > 0 && (
                  <div role="group" aria-labelledby="ss-pieces">
                    <p className={HEADING} id="ss-pieces">
                      Pieces
                    </p>
                    {shown.map((p) => (
                      <ProductOption key={p.id} product={p} className={ROW} {...optProps(`p-${p.id}`)} />
                    ))}
                  </div>
                )}
                {cats.length > 0 && (
                  <div role="group" aria-labelledby="ss-cats">
                    <p className={HEADING} id="ss-cats">
                      Categories
                    </p>
                    {cats.map((c) => (
                      <Link key={c.id} className={ROW} {...optProps(`c-${c.id}`)}>
                        <span className="grid size-11 shrink-0 place-items-center rounded-sm border border-line-2 text-ink-2">
                          <Icon name="i-grid" />
                        </span>
                        <span className="flex-1">{c.label}</span>
                        <Icon name="i-arrow" className="size-4 text-ink-3" />
                      </Link>
                    ))}
                  </div>
                )}
                {products.length > 0 ? (
                  <div className="mt-2 border-t border-line pt-2">
                    <Link className={cn(ROW, "font-medium")} {...optProps("all")}>
                      <Icon name="i-search" className="text-ink-2" />
                      <span className="flex-1">
                        See all {products.length} {products.length === 1 ? "result" : "results"}{" "}
                        for “{query}”
                      </span>
                      <Icon name="i-arrow" className="size-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 px-3 pt-6">
                    <p className="font-display text-title text-balance">
                      Nothing matches “{query}” yet.
                    </p>
                    <p className="text-ink-2">
                      Try a simpler word,{shortcuts.length > 0 && " start from one of these,"} or
                      ask for it as a custom build.
                    </p>
                    {shortcuts.length > 0 && (
                      <div role="group" aria-label="Try instead" className="flex flex-wrap gap-2">
                        {shortcuts.map((it) => (
                          <Link key={it.id} className={PILL} {...optProps(`i-${it.id}`)}>
                            {it.label}
                          </Link>
                        ))}
                      </div>
                    )}
                    <a
                      className={cn(btn({ size: "sm" }), "justify-self-start")}
                      href={waLink(`${GENERAL_MSG} I'm looking for: ${query}`)}
                      target="_blank"
                      rel="noopener"
                    >
                      <Icon name="i-wa" />
                      Ask for a custom build
                    </a>
                  </div>
                )}
              </>
            ) : (
              <>
                {recent.length > 0 && (
                  <div role="group" aria-labelledby="ss-recent">
                    <div className="flex items-center justify-between pr-1">
                      <p className={HEADING} id="ss-recent">
                        Recent
                      </p>
                      <button
                        type="button"
                        onClick={clear}
                        className="mt-2 min-h-11 cursor-pointer rounded-md border-0 bg-transparent px-3 font-mono text-micro text-ink-3 uppercase transition-colors hover:text-ink"
                      >
                        Clear
                      </button>
                    </div>
                    {recent.map((r) => (
                      <Link key={r} className={ROW} {...optProps(`r-${r}`)}>
                        <Icon name="i-clock" className="text-ink-3" />
                        <span className="flex-1 truncate">{r}</span>
                      </Link>
                    ))}
                  </div>
                )}
                {shortcuts.length > 0 && (
                  <div role="group" aria-labelledby="ss-start" className="px-1">
                    <p className={cn(HEADING, "px-2")} id="ss-start">
                      Not sure? Start here
                    </p>
                    <div className="flex flex-wrap gap-2 px-2">
                      {shortcuts.map((it) => (
                        <Link key={it.id} className={PILL} {...optProps(`i-${it.id}`)}>
                          {it.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                <div role="group" aria-labelledby="ss-browse">
                  <p className={HEADING} id="ss-browse">
                    Browse by type
                  </p>
                  <div className="grid grid-cols-3 gap-2 px-2">
                    {covers.map((c) => (
                      <Link
                        key={c.id}
                        className="group grid gap-2 rounded-md p-1 text-ink no-underline transition-colors aria-selected:bg-bg-2 hover:bg-bg-2"
                        {...optProps(`c-${c.id}`)}
                      >
                        <span
                          className="block aspect-square overflow-hidden rounded-md bg-(--vbg)"
                          style={{ "--vbg": c.cover.bg } as React.CSSProperties}
                        >
                          <img
                            src={sqSrc(c.cover, 560)}
                            alt=""
                            width={160}
                            height={160}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-240 group-hover:scale-[1.04]"
                          />
                        </span>
                        <span className="px-1 text-mini">
                          {c.label}{" "}
                          <span className="font-mono text-micro text-ink-3 tabular-nums">{c.count}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <p className="hidden border-t border-line px-4 py-3 font-mono text-micro text-ink-3 uppercase sm:block">
            ↑ ↓ to move · Enter to open · Esc to close
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ProductOption({
  product,
  className,
  ...rest
}: { product: Product; className: string; href: string } & Omit<
  React.ComponentProps<typeof Link>,
  "href" | "className"
>) {
  return (
    <Link className={className} {...rest}>
      <span
        className="block size-11 shrink-0 overflow-hidden rounded-sm bg-(--vbg)"
        style={{ "--vbg": product.bg } as React.CSSProperties}
      >
        <img
          src={sqSrc(product, 560)}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </span>
      <span className="grid min-w-0 flex-1">
        <span className="truncate">{product.title}</span>
        <span className="font-mono text-micro text-ink-3 uppercase">{product.kind}</span>
      </span>
      <span className="font-display text-ui tabular-nums">{formatPrice(product.price)}</span>
    </Link>
  );
}
