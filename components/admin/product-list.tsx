"use client";

/* eslint-disable @next/next/no-img-element */

import { useState, useTransition } from "react";
import Link from "next/link";
import { moveProduct } from "@/app/admin/actions";
import { IDLE } from "@/lib/admin-form";
import { squareImage } from "@/lib/images";
import { normalize } from "@/lib/search";
import { formatNumber, formatPrice } from "@/lib/format";
import { FormStatus } from "./form-status";
import { MoveButtons, useMoveFocus, type Direction } from "./move-buttons";
import { INPUT, LABEL, SELECT_WRAP } from "./styles";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export type ProductListItem = {
  slug: string;
  no: string;
  title: string;
  category: { id: string; name: string };
  price: number;
  img: string | null;
  imageId: string | null;
  bg: string;
  hidden: boolean;
  heroPosition: number | null;
  likes: number;
};

const ROW =
  "group grid min-w-0 flex-1 grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-surface p-3 text-ink no-underline transition-[border-color,box-shadow] hover:border-ink hover:shadow-e1 sm:grid-cols-[64px_minmax(0,1fr)_auto]";

const BADGE = "rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase";

/** Every word typed has to be in the title or the number; "7" finds No. 007. */
function matches(p: ProductListItem, query: string): boolean {
  const text = normalize(`${p.title} ${p.no} ${Number.parseInt(p.no, 10)}`);
  return normalize(query)
    .split(" ")
    .every((word) => text.includes(word));
}

/**
 * The admin's pieces in shelf order, with a search box, a category filter and the
 * buttons that move a piece along the shelf. Moving is off while the list is narrowed:
 * "up" means past the piece above it on the shelf, which may not be on screen.
 */
export function ProductList({
  products,
  categories,
}: {
  products: ProductListItem[];
  categories: { id: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState(IDLE);
  const [pending, startTransition] = useTransition();
  const { listRef, follow } = useMoveFocus(products);

  const narrowed = normalize(query) !== "" || cat !== "all";
  const shown = narrowed
    ? products.filter((p) => (cat === "all" || p.category.id === cat) && matches(p, query))
    : products;

  const move = (slug: string, direction: Direction) => {
    if (pending) return;
    follow(slug, direction);
    startTransition(async () => {
      const result = await moveProduct({ slug, direction }).catch(
        () => ({ status: "error", message: "Could not move it. Try again." }) as const,
      );
      // in the same moment as the new order, see form-dialog.tsx
      startTransition(() => setStatus(result));
    });
  };

  return (
    <div className="grid gap-5">
      <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="grid gap-2">
          <label htmlFor="find-piece" className={LABEL}>
            Find a piece
          </label>
          <input
            id="find-piece"
            type="search"
            value={query}
            placeholder="Title or number"
            onChange={(e) => setQuery(e.currentTarget.value)}
            className={INPUT}
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="find-category" className={LABEL}>
            Category
          </label>
          <span className={SELECT_WRAP}>
            <select
              id="find-category"
              value={cat}
              onChange={(e) => setCat(e.currentTarget.value)}
              className={cn(INPUT, "cursor-pointer pr-10")}
            >
              <option value="all">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </span>
        </div>
      </div>

      <div className="flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1">
        <p className="text-mini text-ink-3" role="status">
          {narrowed
            ? `${shown.length} of ${products.length} pieces. Clear the search to change the order.`
            : `${products.length} pieces, in the order customers see them.`}
        </p>
        <FormStatus state={status} />
      </div>

      {shown.length ? (
        <ul ref={listRef} className="m-0 grid list-none gap-3 p-0" aria-busy={pending}>
          {shown.map((p, i) => (
            <li key={p.slug} data-row={p.slug} className="flex items-stretch gap-2">
              <Link href={`/admin/products/${p.slug}`} className={ROW}>
                <span
                  className="row-span-2 block size-16 overflow-hidden rounded-md bg-(--vbg) sm:row-span-1"
                  style={{ "--vbg": p.bg } as React.CSSProperties}
                >
                  <img
                    src={squareImage(p.img, p.imageId).w560}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className={cn("size-full object-cover", p.hidden && "opacity-50")}
                  />
                </span>
                <span className="grid min-w-0 grid-cols-1 gap-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="min-w-0 font-display text-title sm:truncate">{p.title}</span>
                    {p.heroPosition ? <span className={BADGE}>Hero {p.heroPosition}</span> : null}
                    {p.hidden ? <span className={BADGE}>Hidden</span> : null}
                  </span>
                  <span className="font-mono text-micro text-ink-3 uppercase">
                    No. {p.no} · {p.category.name} · {formatNumber(p.likes)} {p.likes === 1 ? "like" : "likes"}
                  </span>
                </span>
                <span className="col-start-2 flex items-center gap-4 sm:col-start-auto">
                  <span className="font-display text-numeral tabular-nums">{formatPrice(p.price)}</span>
                  <Icon
                    name="i-arrow"
                    className="text-ink-3 transition-transform duration-240 group-hover:translate-x-1"
                  />
                </span>
              </Link>
              <span className="flex flex-col justify-center gap-2 sm:flex-row sm:items-center">
                <MoveButtons
                  name={p.title}
                  canUp={!narrowed && i > 0}
                  canDown={!narrowed && i < shown.length - 1}
                  onMove={(d) => move(p.slug, d)}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-4 rounded-lg border border-dashed border-line-2 px-6 py-10 text-center">
          <p className="text-ui text-ink-2">No piece matches that.</p>
          <button
            type="button"
            className={btn({ variant: "ghost", size: "sm" })}
            onClick={() => {
              setQuery("");
              setCat("all");
            }}
          >
            Show every piece
          </button>
        </div>
      )}
    </div>
  );
}
