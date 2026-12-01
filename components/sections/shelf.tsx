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
    <section className="section" id="shelf" aria-labelledby="shelf-title">
      <div className="wrap">
        <motion.div
          className="section-head"
          variants={reveal}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          <div>
            <p className="eyebrow">The shelf</p>
            <h2 className="h2" id="shelf-title">
              Ready to print again, in your size.
            </h2>
          </div>
          <p className="section-sub">
            Every piece here has been printed before. Order it as shown, or ask for a
            different size, colour or finish.
          </p>
        </motion.div>

        <div className="filters">
          <div className="frow">
            <span className="flabel" id="cat-label">
              Category
            </span>
            <div className="chips" role="group" aria-labelledby="cat-label">
              {CATS.map((c) => {
                const n =
                  c.id === "all"
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.cat === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="chip"
                    aria-pressed={cat === c.id}
                    onClick={() => setCat(c.id)}
                  >
                    {c.label}
                    <span className="n">{n}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="frow">
            <span className="flabel" id="tag-label">
              Narrow by
            </span>
            <div className="chips" role="group" aria-labelledby="tag-label">
              {TAGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="chip"
                  aria-pressed={tags.has(t.id)}
                  onClick={() => toggleTag(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="fmeta">
            <p className="count" aria-live="polite">
              Showing {list.length} of {PRODUCTS.length}
            </p>
            <div className="fmeta-r">
              {filtersOn && (
                <button type="button" className="linkish" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
              <label className="sort" htmlFor="sort">
                <span className="flabel">Sort</span>
                <span className="select">
                  <select
                    id="sort"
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
          className="shelf-grid"
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={revealViewport}
        >
          {list.length ? (
            list.map((p) => (
              /* the slot carries the reveal so the card keeps its own hover transform */
              <motion.div key={p.id} className="card-in" variants={revealChild}>
                <ProductCard product={p} />
              </motion.div>
            ))
          ) : (
            <div className="empty">
              <p className="empty-title">
                Nothing on the shelf matches all of those.
              </p>
              <p>Try fewer filters, or ask me for a custom build.</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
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
