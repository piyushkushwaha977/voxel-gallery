import Link from "next/link";
import { CATS, TAGS, type TagId } from "@/lib/products";
import {
  SORTS,
  exploreHref,
  getCategoryCounts,
  getProducts,
  parseFilter,
} from "@/lib/catalog";
import { ProductCard } from "@/components/shelf/product-card";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";

/*
 * The same chip rows as the home page's shelf, but each chip is a link to a URL
 * rather than a button flipping state. `data-on` marks the chip in force (a link
 * cannot be aria-pressed; aria-current says the same thing to a screen reader).
 */
const CHIP_ROW =
  "flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1 art-scroll-fade [scrollbar-width:none] [&::-webkit-scrollbar]:hidden after:flex-[0_0_24px] after:content-[''] md:flex-wrap md:overflow-x-visible md:pb-0 md:mask-none md:after:content-none";

const CHIP =
  "group inline-flex min-h-11 items-center gap-2 rounded-md border border-line-2 bg-transparent px-4 text-ui whitespace-nowrap text-ink no-underline transition-[background-color,border-color,color,transform] hover:border-ink hover:not-data-on:bg-bg-2 active:translate-y-px data-on:border-ink data-on:bg-ink data-on:text-bg";

const ROW_LABEL = "shrink-0 font-mono text-micro text-ink-3 uppercase md:w-24";

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6";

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

export async function ExploreResults({
  searchParams,
}: {
  searchParams: PageProps<"/explore">["searchParams"];
}) {
  const filter = parseFilter(await searchParams);
  const [list, counts, all] = await Promise.all([
    getProducts(filter),
    getCategoryCounts(),
    getProducts(),
  ]);

  const filtersOn = Boolean(filter.cat) || filter.tags.length > 0;

  /** The current tag set with one tag switched on or off. */
  const withTag = (id: TagId): TagId[] =>
    filter.tags.includes(id) ? filter.tags.filter((t) => t !== id) : [...filter.tags, id];

  return (
    <>
      <div className="mb-8 grid gap-4 border-y border-line py-4">
        <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-4">
          <span className={ROW_LABEL} id="explore-cat-label">
            Category
          </span>
          <nav className={CHIP_ROW} aria-labelledby="explore-cat-label">
            {CATS.map((c) => (
              <Chip
                key={c.id}
                href={exploreHref({ ...filter, cat: c.id === "all" ? undefined : c.id })}
                on={(filter.cat ?? "all") === c.id}
              >
                {c.label}
                <span className="font-mono text-micro tracking-mini text-ink-3 tabular-nums group-data-on:text-inherit group-data-on:opacity-70">
                  {counts[c.id]}
                </span>
              </Chip>
            ))}
          </nav>
        </div>

        <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-4">
          <span className={ROW_LABEL} id="explore-tag-label">
            Narrow by
          </span>
          <nav className={CHIP_ROW} aria-labelledby="explore-tag-label">
            {TAGS.map((t) => (
              <Chip
                key={t.id}
                href={exploreHref({ ...filter, tags: withTag(t.id) })}
                on={filter.tags.includes(t.id)}
              >
                {t.label}
              </Chip>
            ))}
          </nav>
        </div>

        <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-4">
          <span className={ROW_LABEL} id="explore-sort-label">
            Sort
          </span>
          <nav className={CHIP_ROW} aria-labelledby="explore-sort-label">
            {SORTS.map((s) => (
              <Chip
                key={s.value}
                href={exploreHref({ ...filter, sort: s.value })}
                on={filter.sort === s.value}
              >
                {s.label}
              </Chip>
            ))}
          </nav>
        </div>

        <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-micro text-ink-3 uppercase tabular-nums" aria-live="polite">
            Showing {list.length} of {all.length}
          </p>
          {filtersOn && (
            <Link
              href={exploreHref({ sort: filter.sort })}
              scroll={false}
              className={btn({ variant: "ghost", size: "sm" })}
            >
              <Icon name="i-close" className="size-4" />
              Clear filters
            </Link>
          )}
        </div>
      </div>

      {list.length ? (
        <ul className={`${GRID} m-0 list-none p-0`}>
          {list.map((p) => (
            <li key={p.id} className="flex min-w-0 *:flex-auto">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-3 rounded-lg border border-dashed border-line-2 px-6 py-16 text-center">
          <p className="font-display text-title">Nothing here matches all of those.</p>
          <p className="text-ink-2">Try fewer filters, or ask me for a custom build.</p>
          <Link
            href={exploreHref({ sort: filter.sort })}
            scroll={false}
            className={btn({ variant: "ghost", size: "sm" })}
          >
            Clear filters
          </Link>
        </div>
      )}
    </>
  );
}

/** Shown for the instant before the URL is read: the filter band and empty cards. */
export function ExploreResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-8 h-60 border-y border-line" />
      <div className={GRID}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[4/5] rounded-lg border border-line bg-bg-2" />
        ))}
      </div>
    </div>
  );
}
