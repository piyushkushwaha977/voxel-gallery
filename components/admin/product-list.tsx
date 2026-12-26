"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { moveProduct } from "@/app/admin/actions";
import { IDLE } from "@/lib/admin-form";
import { squareImage } from "@/lib/images";
import { CATS, type CategoryId } from "@/lib/products";
import { normalize } from "@/lib/search";
import { formatNumber, formatPrice } from "@/lib/format";
import { FormStatus } from "./form-status";
import { INPUT, LABEL, SELECT_WRAP } from "./styles";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export type ProductListItem = {
  slug: string;
  no: string;
  title: string;
  category: CategoryId;
  price: number;
  img: string | null;
  imageId: string | null;
  bg: string;
  hidden: boolean;
  heroPosition: number | null;
  likes: number;
};

type Direction = "up" | "down";

const ROW =
  "group grid min-w-0 flex-1 grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-surface p-3 text-ink no-underline transition-[border-color,box-shadow] hover:border-ink hover:shadow-e1 sm:grid-cols-[64px_minmax(0,1fr)_auto]";

const BADGE = "rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase";

const MOVE = cn(btn({ variant: "ghost", size: "sm" }), "size-11 px-0 disabled:opacity-40");

const categoryLabel = (id: CategoryId) => CATS.find((c) => c.id === id)?.label ?? id;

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
export function ProductList({ products }: { products: ProductListItem[] }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [status, setStatus] = useState(IDLE);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLUListElement>(null);
  const moved = useRef<{ slug: string; direction: Direction } | null>(null);

  const narrowed = normalize(query) !== "" || cat !== "all";
  const shown = narrowed
    ? products.filter((p) => (cat === "all" || p.category === cat) && matches(p, query))
    : products;

  const move = (slug: string, direction: Direction) => {
    if (pending) return;
    moved.current = { slug, direction };
    startTransition(async () => {
      const result = await moveProduct({ slug, direction }).catch(
        () => ({ status: "error", message: "Could not move it. Try again." }) as const,
      );
      setStatus(result);
    });
  };

  // The list re-orders under the button that was pressed, which can drop the focus. Put
  // it back on that piece, on the other button if this one has reached the end.
  useEffect(() => {
    const last = moved.current;
    if (!last) return;
    moved.current = null;
    const row = listRef.current?.querySelector(`[data-slug="${last.slug}"]`);
    const button = (d: Direction) => row?.querySelector<HTMLButtonElement>(`[data-move="${d}"]`);
    const wanted = button(last.direction);
    (wanted?.disabled ? button(last.direction === "up" ? "down" : "up") : wanted)?.focus();
  }, [products]);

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
              onChange={(e) => setCat(e.currentTarget.value as CategoryId | "all")}
              className={cn(INPUT, "cursor-pointer pr-10")}
            >
              {CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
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
            <li key={p.slug} data-slug={p.slug} className="flex items-stretch gap-2">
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
                    No. {p.no} · {categoryLabel(p.category)} · {formatNumber(p.likes)} {p.likes === 1 ? "like" : "likes"}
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
                <button
                  type="button"
                  data-move="up"
                  aria-label={`Move ${p.title} up`}
                  title="Move up"
                  disabled={narrowed || i === 0}
                  onClick={() => move(p.slug, "up")}
                  className={MOVE}
                >
                  <Icon name="i-arrow" className="-rotate-90" />
                </button>
                <button
                  type="button"
                  data-move="down"
                  aria-label={`Move ${p.title} down`}
                  title="Move down"
                  disabled={narrowed || i === shown.length - 1}
                  onClick={() => move(p.slug, "down")}
                  className={MOVE}
                >
                  <Icon name="i-arrow" className="rotate-90" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-4 rounded-lg border border-dashed border-line-2 px-6 py-10 text-center">
          <p className="text-ui text-ink-2">No piece matches that.</p>
          <button
            type="button"
            className={cn(btn({ variant: "ghost", size: "sm" }))}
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
