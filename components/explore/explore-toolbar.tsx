"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  PRICE_CAPS,
  SORTS,
  activeCount,
  budgetLabel,
  exploreHref,
  type ExploreFilter,
  type ProductFilter,
  type ShopLists,
} from "@/lib/catalog";
import { useRecentSearches } from "@/hooks/use-recent-searches";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * The search box on /explore, and on phones the bar it sits in: it sticks under the
 * header, so search and filters are always a thumb away however far down the list
 * you are. The filters themselves open in a sheet from the bottom on phones; from
 * `md` up the page shows them as rows instead and this is just the search box.
 */
export function ExploreToolbar({
  filter,
  lists,
  counts,
  total,
  shown,
  className,
  style,
}: {
  filter: ExploreFilter;
  lists: ShopLists;
  /** Pieces per category id, and all of them. */
  counts: Record<string, number>;
  total: number;
  shown: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const n = activeCount(filter);

  // It has to be a child of the tall results container itself, or it stops
  // sticking at the end of whatever short box wraps it.
  return (
    <div
      style={style}
      className={cn(
        "z-30 flex items-center gap-2 max-md:sticky max-md:top-[calc(64px+env(safe-area-inset-top,0px))] max-md:-mx-gutter max-md:border-b max-md:border-line max-md:bg-bg/94 max-md:px-gutter max-md:py-2 max-md:backdrop-blur-md",
        className,
      )}
    >
      <ExploreSearch filter={filter} />
      <FilterSheet filter={filter} lists={lists} counts={counts} total={total} shown={shown}>
        <button
          type="button"
          className={cn(
            btn({ variant: "ghost", size: "sm" }),
            "relative shrink-0 px-3 md:hidden",
            n > 0 && "border-ink",
          )}
        >
          <Icon name="i-filter" />
          Filters
          {n > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-ink font-mono text-micro text-bg tabular-nums">
              {n}
            </span>
          )}
        </button>
      </FilterSheet>
    </div>
  );
}

const DEBOUNCE_MS = 250;

/**
 * Filters the page as you type (debounced), and works as a plain GET form before
 * JavaScript has loaded. The rest of the filter rides along in hidden fields.
 */
function ExploreSearch({ filter }: { filter: ExploreFilter }) {
  const router = useRouter();
  const { remember } = useRecentSearches();
  const [value, setValue] = useState(filter.q ?? "");
  // The last q this box asked for. A different q arriving in the props came from
  // somewhere else (a pill, the header search), so the box takes it up.
  const [sent, setSent] = useState(filter.q);
  if (filter.q !== sent) {
    setSent(filter.q);
    setValue(filter.q ?? "");
  }

  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const push = (raw: string) => {
    const q = raw.replace(/\s+/g, " ").trim() || undefined;
    setSent(q);
    router.replace(exploreHref({ ...filter, q }), { scroll: false });
  };

  return (
    <form
      role="search"
      action="/explore"
      method="get"
      className="relative flex min-w-0 flex-1 items-center md:max-w-measure-short"
      onSubmit={(e) => {
        e.preventDefault();
        window.clearTimeout(timer.current);
        push(value);
        if (value.trim()) remember(value);
        // close the phone keyboard so the results are visible
        (e.currentTarget.elements.namedItem("q") as HTMLInputElement | null)?.blur();
      }}
    >
      {filter.cat && <input type="hidden" name="cat" value={filter.cat} />}
      {filter.tags.map((t) => (
        <input key={t} type="hidden" name="tag" value={t} />
      ))}
      {filter.max && <input type="hidden" name="max" value={filter.max} />}
      {filter.sort !== "featured" && <input type="hidden" name="sort" value={filter.sort} />}
      <Icon name="i-search" className="pointer-events-none absolute left-3 text-ink-3" />
      <input
        type="search"
        name="q"
        aria-label="Search pieces"
        placeholder="Search figures, lamps, gifts…"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={60}
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          setValue(next);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => push(next), DEBOUNCE_MS);
        }}
        className="min-h-11 w-full min-w-0 appearance-none rounded-md border border-line-2 bg-surface py-0 pr-11 pl-10 text-ui text-ink transition-[border-color] placeholder:text-ink-3 hover:border-ink focus:border-ink [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            window.clearTimeout(timer.current);
            push("");
          }}
          className="absolute right-0 grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-ink-2 transition-colors hover:text-ink active:translate-y-px"
        >
          <Icon name="i-close" className="size-4" />
        </button>
      )}
    </form>
  );
}

const SHEET_CHIP =
  "group inline-flex min-h-11 items-center gap-2 rounded-md border border-line-2 px-4 text-ui text-ink no-underline transition-[background-color,border-color,color,transform] hover:border-ink hover:not-data-on:bg-bg-2 active:translate-y-px data-on:border-ink data-on:bg-ink data-on:text-bg";

function SheetChip({
  href,
  on,
  children,
}: {
  href: string;
  on: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      replace
      className={SHEET_CHIP}
      data-on={on || undefined}
      aria-current={on ? "true" : undefined}
    >
      {children}
    </Link>
  );
}

function SheetSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-line py-5">
      <h3 className="font-mono text-micro text-ink-3 uppercase">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

/**
 * The phone filter sheet. Every chip is still a link, so the URL stays the only
 * place the filter lives; the list behind updates as you tap, and the button at the
 * bottom says how many pieces you will see.
 */
function FilterSheet({
  filter,
  lists,
  counts,
  total,
  shown,
  children,
}: {
  filter: ExploreFilter;
  lists: ShopLists;
  /** Pieces per category id, and all of them. */
  counts: Record<string, number>;
  total: number;
  shown: number;
  children: React.ReactNode;
}) {
  const withTag = (id: string): string[] =>
    filter.tags.includes(id) ? filter.tags.filter((t) => t !== id) : [...filter.tags, id];
  const at = (patch: Partial<ProductFilter>) => exploreHref({ ...filter, ...patch });

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-80 bg-scrim backdrop-blur-xs motion-safe:data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-81 flex max-h-[88dvh] flex-col rounded-t-xl bg-surface text-ink shadow-e4 motion-safe:data-[state=open]:animate-sheet-up"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
            <Dialog.Title className="font-display text-title">Filters</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-line-2 bg-transparent text-ink transition-[border-color,background-color,transform] hover:border-ink hover:bg-bg-2 active:translate-y-px"
            >
              <Icon name="i-close" />
            </Dialog.Close>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
            <SheetSection title="Category">
              {[{ id: undefined, label: "All" }, ...lists.categories].map((c) => (
                <SheetChip key={c.id ?? "all"} href={at({ cat: c.id })} on={filter.cat === c.id}>
                  {c.label}
                  <span className="font-mono text-micro text-ink-3 tabular-nums group-data-on:text-inherit group-data-on:opacity-70">
                    {c.id ? counts[c.id] : total}
                  </span>
                </SheetChip>
              ))}
            </SheetSection>
            {lists.tags.length > 0 && (
              <SheetSection title="Style">
                {lists.tags.map((t) => (
                  <SheetChip key={t.id} href={at({ tags: withTag(t.id) })} on={filter.tags.includes(t.id)}>
                    {t.label}
                  </SheetChip>
                ))}
              </SheetSection>
            )}
            <SheetSection title="Budget">
              <SheetChip href={at({ max: undefined })} on={!filter.max}>
                Any price
              </SheetChip>
              {PRICE_CAPS.map((cap) => (
                <SheetChip key={cap} href={at({ max: cap })} on={filter.max === cap}>
                  {budgetLabel(cap)}
                </SheetChip>
              ))}
            </SheetSection>
            <SheetSection title="Sort by">
              {SORTS.map((s) => (
                <SheetChip key={s.value} href={at({ sort: s.value })} on={filter.sort === s.value}>
                  {s.label}
                </SheetChip>
              ))}
            </SheetSection>
          </div>

          <div className="flex items-center gap-3 border-t border-line px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
            <Link
              href={exploreHref({ q: filter.q, sort: filter.sort })}
              scroll={false}
              replace
              className={cn(btn({ variant: "ghost" }), activeCount(filter) === 0 && "invisible")}
            >
              Clear all
            </Link>
            <Dialog.Close className={cn(btn(), "flex-1")}>
              {shown === 0 ? "No pieces match" : `Show ${shown} ${shown === 1 ? "piece" : "pieces"}`}
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
