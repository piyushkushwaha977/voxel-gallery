/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { sqSrc } from "@/lib/products";
import {
  PRICE_CAPS,
  SORTS,
  activeCount,
  budgetLabel,
  categoryCovers,
  exploreHref,
  parseFilter,
  type ProductFilter,
} from "@/lib/catalog";
import { getCategoryCounts, getProducts, getShopLists } from "@/lib/catalog-data";
import { getWhatsappNumber } from "@/lib/settings-data";
import { GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { ENTER, enterStep } from "@/lib/motion";
import { ExploreGrid } from "./explore-grid";
import { ExploreToolbar } from "./explore-toolbar";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/*
 * The same chip rows as the home page's shelf, but each chip is a link to a URL
 * rather than a button flipping state. `data-on` marks the chip in force (a link
 * cannot be aria-pressed; aria-current says the same thing to a screen reader).
 *
 * On phones (below `md`) the rows give way to a sticky search-and-filters bar, a
 * strip of category pictures and a few plain-language starting points; from `md` up
 * the rows are back, with the search box above them.
 */
const CHIP_ROW =
  "flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1 art-scroll-fade [scrollbar-width:none] [&::-webkit-scrollbar]:hidden after:flex-[0_0_24px] after:content-[''] md:flex-wrap md:overflow-x-visible md:pb-0 md:mask-none md:after:content-none";

const CHIP =
  "group inline-flex min-h-11 items-center gap-2 rounded-md border border-line-2 bg-transparent px-4 text-ui whitespace-nowrap text-ink no-underline transition-[background-color,border-color,color,transform] hover:border-ink hover:not-data-on:bg-bg-2 active:translate-y-px data-on:border-ink data-on:bg-ink data-on:text-bg";

const ROW_LABEL = "shrink-0 font-mono text-micro text-ink-3 uppercase md:w-24";

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6";

/** A sideways strip on phones, with the fade that says there is more. */
const STRIP =
  "-mx-gutter flex flex-nowrap gap-2 overflow-x-auto px-gutter pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden after:flex-[0_0_8px] after:content-['']";

function Chip({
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
      className={CHIP}
      data-on={on || undefined}
      aria-current={on ? "true" : undefined}
    >
      {children}
    </Link>
  );
}

/** A filter in force, as a pill that removes it. */
function Pill({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-label={label}
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-ink bg-bg-2 pr-3 pl-4 text-ui text-ink no-underline transition-[background-color,transform] hover:bg-line active:translate-y-px"
    >
      {children}
      <Icon name="i-close" className="size-4 text-ink-2" />
    </Link>
  );
}

export async function ExploreResults({
  searchParams,
}: {
  searchParams: PageProps<"/explore">["searchParams"];
}) {
  const lists = await getShopLists();
  const filter = parseFilter(await searchParams, lists);
  const [list, counts, all, whatsapp] = await Promise.all([
    getProducts(filter),
    getCategoryCounts(),
    getProducts(),
    getWhatsappNumber(),
  ]);
  const covers = categoryCovers(all, lists.categories);

  const narrowed = activeCount(filter) > 0 || Boolean(filter.q);

  /** The current tag set with one tag switched on or off. */
  const withTag = (id: string): string[] =>
    filter.tags.includes(id) ? filter.tags.filter((t) => t !== id) : [...filter.tags, id];
  const at = (patch: Partial<ProductFilter>) => exploreHref({ ...filter, ...patch });
  const clearHref = exploreHref({ sort: filter.sort });
  const catLabel = lists.categories.find((c) => c.id === filter.cat)?.label;
  const tagsOn = filter.tags.flatMap((id) => lists.tags.find((t) => t.id === id) ?? []);

  const pills = (
    <div className="flex flex-wrap items-center gap-2">
      <p
        className="mr-2 inline-flex min-h-11 items-center font-mono text-micro text-ink-3 uppercase tabular-nums"
        aria-live="polite"
      >
        {filter.q ? `${list.length} for “${filter.q}”` : `Showing ${list.length} of ${all.length}`}
      </p>
      {filter.q && (
        <Pill href={at({ q: undefined })} label={`Remove search ${filter.q}`}>
          “{filter.q}”
        </Pill>
      )}
      {filter.cat && catLabel && (
        <Pill href={at({ cat: undefined })} label={`Remove ${catLabel}`}>
          {catLabel}
        </Pill>
      )}
      {tagsOn.map((t) => (
        <Pill key={t.id} href={at({ tags: withTag(t.id) })} label={`Remove ${t.label}`}>
          {t.label}
        </Pill>
      ))}
      {filter.max && (
        <Pill href={at({ max: undefined })} label={`Remove ${budgetLabel(filter.max)}`}>
          {budgetLabel(filter.max)}
        </Pill>
      )}
      {narrowed && (
        <Link
          href={clearHref}
          scroll={false}
          className="inline-flex min-h-11 items-center px-2 font-mono text-micro text-ink-2 uppercase underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Clear all
        </Link>
      )}
    </div>
  );

  return (
    <>
      <ExploreToolbar
        filter={filter}
        lists={lists}
        counts={counts}
        total={all.length}
        shown={list.length}
        className={`mb-4 ${ENTER}`}
        style={enterStep(3)}
      />
      <div className={`mb-6 grid gap-4 ${ENTER}`} style={enterStep(3)}>

        {/* Phones: pick a category by its picture. Tapping the one in force clears it. */}
        <nav aria-label="Browse by type" className="grid gap-2 md:hidden">
          <p className="font-mono text-micro text-ink-3 uppercase">Browse by type</p>
          <ul className={cn(STRIP, "m-0 list-none p-0")}>
            {covers.map((c) => {
              const on = filter.cat === c.id;
              return (
                <li key={c.id} className="shrink-0">
                  <Link
                    href={at({ cat: on ? undefined : c.id })}
                    scroll={false}
                    aria-current={on ? "true" : undefined}
                    className="group grid w-22 gap-2 text-ink no-underline active:translate-y-px"
                  >
                    <span
                      className="block aspect-square overflow-hidden rounded-lg border border-line bg-(--vbg) transition-shadow group-aria-[current=true]:shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--ink)]"
                      style={{ "--vbg": c.cover.bg } as React.CSSProperties}
                    >
                      <img
                        src={sqSrc(c.cover, 560)}
                        alt=""
                        width={88}
                        height={88}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    </span>
                    <span className="text-mini">
                      {c.label}{" "}
                      <span className="font-mono text-micro text-ink-3 tabular-nums">{c.count}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Phones: plain-language starting points, for when the categories mean little. */}
        {!narrowed && lists.shortcuts.length > 0 && (
          <nav aria-label="Start here" className="grid gap-2 md:hidden">
            <p className="font-mono text-micro text-ink-3 uppercase">Not sure? Start here</p>
            <ul className={cn(STRIP, "m-0 list-none p-0")}>
              {lists.shortcuts.map((it) => (
                <li key={it.id} className="shrink-0">
                  <Link href={exploreHref(it.filter)} scroll={false} className={CHIP}>
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* From `md` up: the filter rows. */}
        <div className="grid gap-4 border-y border-line py-4 max-md:hidden">
          <div className="flex min-w-0 flex-row items-center gap-4">
            <span className={ROW_LABEL} id="explore-cat-label">
              Category
            </span>
            <nav className={CHIP_ROW} aria-labelledby="explore-cat-label">
              {[{ id: undefined, label: "All" }, ...lists.categories].map((c) => (
                <Chip key={c.id ?? "all"} href={at({ cat: c.id })} on={filter.cat === c.id}>
                  {c.label}
                  <span className="font-mono text-micro tracking-mini text-ink-3 tabular-nums group-data-on:text-inherit group-data-on:opacity-70">
                    {c.id ? counts[c.id] : all.length}
                  </span>
                </Chip>
              ))}
            </nav>
          </div>

          {lists.tags.length > 0 && (
            <div className="flex min-w-0 flex-row items-center gap-4">
              <span className={ROW_LABEL} id="explore-tag-label">
                Narrow by
              </span>
              <nav className={CHIP_ROW} aria-labelledby="explore-tag-label">
                {lists.tags.map((t) => (
                  <Chip key={t.id} href={at({ tags: withTag(t.id) })} on={filter.tags.includes(t.id)}>
                    {t.label}
                  </Chip>
                ))}
              </nav>
            </div>
          )}

          <div className="flex min-w-0 flex-row items-center gap-4">
            <span className={ROW_LABEL} id="explore-budget-label">
              Budget
            </span>
            <nav className={CHIP_ROW} aria-labelledby="explore-budget-label">
              <Chip href={at({ max: undefined })} on={!filter.max}>
                Any price
              </Chip>
              {PRICE_CAPS.map((cap) => (
                <Chip key={cap} href={at({ max: cap })} on={filter.max === cap}>
                  {budgetLabel(cap)}
                </Chip>
              ))}
            </nav>
          </div>

          <div className="flex min-w-0 flex-row items-center gap-4">
            <span className={ROW_LABEL} id="explore-sort-label">
              Sort
            </span>
            <nav className={CHIP_ROW} aria-labelledby="explore-sort-label">
              {SORTS.map((s) => (
                <Chip key={s.value} href={at({ sort: s.value })} on={filter.sort === s.value}>
                  {s.label}
                </Chip>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {list.length ? (
        <ExploreGrid products={list} header={pills} />
      ) : (
        <>
          <div className="mb-5">{pills}</div>
          <div className="grid justify-items-center gap-4 rounded-lg border border-dashed border-line-2 px-6 py-12 text-center motion-safe:animate-fade-in">
            <p className="font-display text-title text-balance">
              {filter.q
                ? `No pieces match “${filter.q}”${activeCount(filter) ? " with those filters" : ""}.`
                : "Nothing here matches all of those."}
            </p>
            <p className="max-w-measure text-ink-2">
              Try a simpler word or fewer filters,
              {lists.shortcuts.length > 0 && " start from one of these,"} or ask me to print
              it as a custom build.
            </p>
            {lists.shortcuts.length > 0 && (
              <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
                {lists.shortcuts.map((it) => (
                  <li key={it.id}>
                    <Link href={exploreHref(it.filter)} scroll={false} className={CHIP}>
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={clearHref} scroll={false} className={btn({ variant: "ghost", size: "sm" })}>
                Clear filters
              </Link>
              <a
                className={btn({ size: "sm" })}
                href={waLink(
                  whatsapp,
                  filter.q ? `${GENERAL_MSG} I'm looking for: ${filter.q}` : GENERAL_MSG,
                )}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask for a custom build
              </a>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/** Shown for the instant before the URL is read: the filter band and empty cards. */
export function ExploreResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-6 h-11 rounded-md border border-line md:max-w-measure-short" />
      <div className="mb-8 h-40 border-y border-line max-md:hidden md:h-60" />
      <div className={GRID}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[4/5] rounded-lg border border-line bg-bg-2" />
        ))}
      </div>
    </div>
  );
}
