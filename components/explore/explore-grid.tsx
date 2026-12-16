"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/products";
import { EASE } from "@/lib/motion";
import { EXPLORE_VIEW_KEY } from "@/lib/site-config";
import { createLocalStore } from "@/hooks/use-local-store";
import { ProductCard } from "@/components/shelf/product-card";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

type View = "grid" | "list";

/** Phones only: two compact cards across (default) or one full card. Remembered. */
const viewStore = createLocalStore<View>(EXPLORE_VIEW_KEY, "grid", (raw) =>
  raw === "list" ? "list" : "grid",
);

const VIEW_BTN =
  "grid size-11 cursor-pointer place-items-center rounded-md border border-line-2 bg-transparent p-0 text-ink-2 transition-[background-color,border-color,color,transform] hover:not-aria-pressed:bg-bg-2 hover:text-ink active:translate-y-px aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg";

/**
 * The explore results. Each card keeps its identity (its key) across filter changes,
 * so when a chip changes the URL and the server sends a new list, cards that stay
 * glide to their new slot, cards that leave fade out, and new ones fade in. The
 * first load staggers the cards in.
 *
 * `header` is the row above the cards (the count and the filters in force); on
 * phones the grid/list switch sits at its end.
 */
export function ExploreGrid({
  products,
  header,
}: {
  products: Product[];
  header?: React.ReactNode;
}) {
  const view = viewStore.use();
  const compact = view === "grid";

  return (
    <>
      <div className="mb-5 flex items-start gap-3">
        <div className="min-w-0 flex-1">{header}</div>
        {products.length > 1 && (
          <div className="flex shrink-0 gap-1 sm:hidden" role="group" aria-label="Layout">
            <button
              type="button"
              className={VIEW_BTN}
              aria-pressed={compact}
              aria-label="Two across"
              onClick={() => viewStore.set("grid")}
            >
              <Icon name="i-grid" />
            </button>
            <button
              type="button"
              className={VIEW_BTN}
              aria-pressed={!compact}
              aria-label="One across"
              onClick={() => viewStore.set("list")}
            >
              <Icon name="i-rows" />
            </button>
          </div>
        )}
      </div>

      <ul
        className={cn(
          "m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6",
          compact && "max-sm:grid-cols-2 max-sm:gap-3",
        )}
      >
        <AnimatePresence mode="popLayout" initial>
          {products.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              className="flex min-w-0 *:flex-auto"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.52, ease: EASE, delay: Math.min(i, 8) * 0.05 },
              }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.24, ease: EASE } }}
              transition={{ layout: { duration: 0.52, ease: EASE } }}
            >
              <ProductCard product={p} compact={compact} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
