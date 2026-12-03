"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CATS,
  PRODUCTS,
  TAGS,
  type CategoryId,
  type TagId,
} from "@/lib/products";
import { reveal, revealChild, revealGroup, revealViewport } from "@/lib/motion";
import { useLikes } from "@/hooks/use-likes";
import { ProductCard } from "@/components/shelf/product-card";
import { btn } from "@/lib/button";

type SortKey = "featured" | "likes" | "price-asc" | "price-desc";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "likes", label: "Most liked" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export function Shelf() {
  const [cat, setCat] = useState<"all" | CategoryId>("all");
  const [tags, setTags] = useState<Set<TagId>>(new Set());
  const [sort, setSort] = useState<SortKey>("featured");
  const { countFor } = useLikes();

  /** Tags narrow cumulatively: a piece has to carry every one that is on. */
  const list = useMemo(() => {
    const active = [...tags];
    const next = PRODUCTS.filter(
      (p) =>
        (cat === "all" || p.cat === cat) && active.every((t) => p.tags.includes(t)),
    );
    if (sort === "likes") {
      next.sort((a, b) => countFor(b.id, b.likes) - countFor(a.id, a.likes));
    } else if (sort === "price-asc") {
      next.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      next.sort((a, b) => b.price - a.price);
    }
    return next;
  }, [cat, tags, sort, countFor]);

  const filtersOn = cat !== "all" || tags.size > 0;

  const clearFilters = () => {
    setCat("all");
    setTags(new Set());
  };

  const toggleTag = (id: TagId) => {
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="py-[clamp(64px,8vw,120px)]" id="shelf" aria-labelledby="shelf-title">
      <div className="wrap">
        <motion.div
          className="mb-[clamp(24px,3vw,36px)] grid gap-4.5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="font-mono text-micro font-medium font-stretch-[87.5%] tracking-[0.09em] text-brass uppercase">The shelf</p>
            <h2 className="mt-3 font-display text-h2 leading-[1.02] font-[780] font-stretch-106% tracking-[-0.04em] text-balance" id="shelf-title">
              Ready to print again, in your size.
            </h2>
          </div>
          <p className="max-w-[46ch] text-ink-2 text-pretty">
            Every piece here has been printed before. Order it as shown, or ask for a
            different size, colour or finish.
          </p>
        </motion.div>

        <div className="mb-7 grid gap-3.5 border-y border-line py-4.5">
          <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-3">
            <span className="w-[86px] shrink-0 font-mono text-micro font-stretch-[87.5%] tracking-[0.08em] text-ink-3 uppercase" id="cat-label">
              Category
            </span>
            <div className="flex min-w-0 gap-2 flex-nowrap overflow-x-auto pb-0.5 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_85%,transparent)] [&::-webkit-scrollbar]:hidden after:flex-[0_0_24px] after:content-[''] md:flex-wrap md:overflow-x-visible md:pb-0 md:[mask-image:none] md:after:content-none" role="group" aria-labelledby="cat-label">
              {CATS.map((c) => {
                const n =
                  c.id === "all"
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.cat === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="group inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border border-line-2 bg-transparent px-3.5 text-[0.92rem] whitespace-nowrap transition-[background-color,border-color,color] duration-150 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
                    aria-pressed={cat === c.id}
                    onClick={() => setCat(c.id)}
                  >
                    {c.label}
                    <span className="font-mono text-[0.68rem] font-stretch-[87.5%] text-ink-3 group-aria-pressed:text-inherit group-aria-pressed:opacity-70">{n}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-stretch gap-2 md:flex-row md:items-center md:gap-3">
            <span className="w-[86px] shrink-0 font-mono text-micro font-stretch-[87.5%] tracking-[0.08em] text-ink-3 uppercase" id="tag-label">
              Narrow by
            </span>
            <div className="flex min-w-0 gap-2 flex-nowrap overflow-x-auto pb-0.5 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_85%,transparent)] [&::-webkit-scrollbar]:hidden after:flex-[0_0_24px] after:content-[''] md:flex-wrap md:overflow-x-visible md:pb-0 md:[mask-image:none] md:after:content-none" role="group" aria-labelledby="tag-label">
              {TAGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="group inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border border-line-2 bg-transparent px-3.5 text-[0.92rem] whitespace-nowrap transition-[background-color,border-color,color] duration-150 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
                  aria-pressed={tags.has(t.id)}
                  onClick={() => toggleTag(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-micro font-stretch-[87.5%] tracking-[0.06em] text-ink-3 uppercase" aria-live="polite">
              Showing {list.length} of {PRODUCTS.length}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {filtersOn && (
                <button type="button" className="cursor-pointer border-0 bg-none px-0.5 py-1.5 text-[0.92rem] text-mat-ink underline underline-offset-[3px]" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
              <label className="inline-flex items-center gap-2.5" htmlFor="sort">
                <span className="shrink-0 font-mono text-micro font-stretch-[87.5%] tracking-[0.08em] text-ink-3 uppercase">
                  Sort
                </span>
                <span className="relative inline-block after:pointer-events-none after:absolute after:top-1/2 after:right-3.5 after:-mt-1.5 after:size-[7px] after:rotate-45 after:border-r-2 after:border-b-2 after:border-ink-2 after:content-['']">
                  <select
                    id="sort"
                    className="min-h-10 cursor-pointer appearance-none rounded-sm border border-line-2 bg-surface py-0 pr-[38px] pl-3 font-[inherit] text-[0.92rem] text-ink"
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
          className="grid grid-cols-1 gap-[clamp(16px,2vw,24px)] sm:grid-cols-2 xl:grid-cols-3"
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
            <div className="col-span-full grid justify-items-center gap-3 rounded-lg border border-dashed border-line-2 px-6 py-14 text-center">
              <p className="font-display text-title font-bold tracking-[-0.02em]">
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
      </div>
    </section>
  );
}
