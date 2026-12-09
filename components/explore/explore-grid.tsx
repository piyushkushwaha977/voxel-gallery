"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/products";
import { EASE } from "@/lib/motion";
import { ProductCard } from "@/components/shelf/product-card";

/**
 * The explore results. Each card keeps its identity (its key) across filter changes,
 * so when a chip changes the URL and the server sends a new list, cards that stay
 * glide to their new slot, cards that leave fade out, and new ones fade in. The
 * first load staggers the cards in.
 */
export function ExploreGrid({ products }: { products: Product[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6">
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
            <ProductCard product={p} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
