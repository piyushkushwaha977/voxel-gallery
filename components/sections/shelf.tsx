"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useCatalog } from "@/components/catalog-provider";
import { reveal, revealChild, revealGroup, revealViewport } from "@/lib/motion";
import { useLikes } from "@/hooks/use-likes";
import { ProductCard } from "@/components/shelf/product-card";
import { Icon } from "@/components/icons";
import { openSearch } from "@/components/search/site-search";
import { btn } from "@/lib/button";

/* A filter row: scrolls sideways on phones with a fade that says "more", wraps from md. */
const CHIP_ROW =
  "flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1 art-scroll-fade [scrollbar-width:none] [&::-webkit-scrollbar]:hidden after:flex-[0_0_24px] after:content-[''] md:flex-wrap md:overflow-x-visible md:pb-0 md:mask-none md:after:content-none";

const CHIP =
  "group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line-2 bg-transparent px-4 text-ui whitespace-nowrap transition-[background-color,border-color,color,transform] hover:border-ink hover:not-aria-pressed:bg-bg-2 active:translate-y-px aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg";

const ROW_LABEL = "shrink-0 font-mono text-micro text-ink-3 uppercase md:w-24";

type SortKey = "featured" | "likes" | "price-asc" | "price-desc";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "likes", label: "Most liked" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export function Shelf() {
  const [cat, setCat] = useState<string>("all");
  const [tags, setTags] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortKey>("featured");
  const { countFor } = useLikes();
  const { products, categories, tags: allTags } = useCatalog();

  /** Tags narrow cumulatively: a piece has to carry every one that is on. */
  const list = useMemo(() => {
    const active = [...tags];
    const next = products.filter(
      (p) =>
        (cat === "all" || p.cat.id === cat) &&
        active.every((id) => p.tags.some((t) => t.id === id)),
    );
    if (sort === "likes") {
      next.sort((a, b) => countFor(b.id, b.likes) - countFor(a.id, a.likes));
    } else if (sort === "price-asc") {
      next.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      next.sort((a, b) => b.price - a.price);
    }
    return next;
  }, [products, cat, tags, sort, countFor]);

  const filtersOn = cat !== "all" || tags.size > 0;

  const clearFilters = () => {
    setCat("all");
    setTags(new Set());
  };

  const toggleTag = (id: string) => {
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="py-section" id="shelf" aria-labelledby="shelf-title">
      <div className="wrap">
        <motion.div
          className="mb-block grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="font-mono text-micro font-medium text-brass uppercase">The shelf</p>
            <h2 className="mt-3 font-display text-h2 text-balance" id="shelf-title">
              Ready to print again, in your size.
            </h2>
          </div>
          <p className="max-w-measure text-ink-2 text-pretty">
            Every piece here has been printed before. Order it as shown, or ask for a
            different size, colour or finish.
          </p>
        </motion.div>

        {/* Phones: the whole catalogue is one search away (the header icon is small). */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openSearch}
          className="mb-4 flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-md border border-line-2 bg-surface px-4 text-left text-ui text-ink-3 transition-[border-color,transform] hover:border-ink active:translate-y-px md:hidden"
        >
          <Icon name="i-search" className="text-ink-2" />
          Search all pieces
        </button>

        <div className="mb-8 grid gap-4 border-y border-line py-4">
          <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-4">
            <span className={ROW_LABEL} id="cat-label">
              Category
            </span>
            <div className={CHIP_ROW} role="group" aria-labelledby="cat-label">
              {[{ id: "all", label: "All" }, ...categories].map((c) => {
                const n =
                  c.id === "all"
                    ? products.length
                    : products.filter((p) => p.cat.id === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={CHIP}
                    aria-pressed={cat === c.id}
                    onClick={() => setCat(c.id)}
                  >
                    {c.label}
                    <span className="font-mono text-micro tracking-mini text-ink-3 tabular-nums group-aria-pressed:text-inherit group-aria-pressed:opacity-70">{n}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {allTags.length > 0 && (
            <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-4">
              <span className={ROW_LABEL} id="tag-label">
                Narrow by
              </span>
              <div className={CHIP_ROW} role="group" aria-labelledby="tag-label">
                {allTags.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={CHIP}
                    aria-pressed={tags.has(t.id)}
                    onClick={() => toggleTag(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-micro text-ink-3 uppercase tabular-nums" aria-live="polite">
              Showing {list.length} of {products.length}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {filtersOn && (
                <button
                  type="button"
                  className={btn({ variant: "ghost", size: "sm" })}
                  onClick={clearFilters}
                >
                  <Icon name="i-close" className="size-4" />
                  Clear filters
                </button>
              )}
              <label className="inline-flex shrink-0 items-center gap-3" htmlFor="sort">
                <span className="shrink-0 font-mono text-micro text-ink-3 uppercase">
                  Sort
                </span>
                <span className="relative block w-52 shrink-0 after:pointer-events-none after:absolute after:top-1/2 after:right-4 after:-mt-1.5 after:size-2 after:rotate-45 after:border-r-2 after:border-b-2 after:border-ink-2 after:content-['']">
                  <select
                    id="sort"
                    className="min-h-11 w-full cursor-pointer appearance-none rounded-md border border-line-2 bg-surface py-0 pr-10 pl-3 font-[inherit] text-ui text-ink transition-[border-color] hover:border-ink"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                  >
                    {SORTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            </div>
          </div>
        </div>

        <motion.div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {list.length ? (
            list.map((p) => (
              /* the slot carries the reveal so the card keeps its own hover transform */
              <motion.div key={p.id} className="flex min-w-0 *:flex-auto" variants={revealChild}>
                <ProductCard product={p} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full grid justify-items-center gap-3 rounded-lg border border-dashed border-line-2 px-6 py-16 text-center">
              <p className="font-display text-title">
                Nothing on the shelf matches all of those.
              </p>
              <p className="text-ink-2">Try fewer filters, or ask me for a custom build.</p>
              <button
                type="button"
                className={btn({ variant: "ghost", size: "sm" })}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          )}
        </motion.div>

        <div className="mt-8 flex justify-center">
          <Link href="/explore" className={btn({ variant: "ghost" })}>
            Explore every piece
            <Icon name="i-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
