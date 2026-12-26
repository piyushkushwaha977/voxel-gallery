"use client";

import { createContext, useContext, useMemo } from "react";
import type { ShopLists } from "@/lib/catalog";
import type { Product } from "@/lib/products";

type Catalog = ShopLists & {
  /** Every product, in shelf order. */
  products: Product[];
  byId: ReadonlyMap<string, Product>;
};

const CatalogContext = createContext<Catalog | null>(null);

/**
 * The products, categories, tags and shortcuts for client components: the header's
 * search, the shelf and the product sheet. The root layout reads them once from the
 * cached catalogue (lib/catalog-data.ts) and hands them down here, so no client
 * component imports that data and none fetches it.
 */
export function CatalogProvider({
  products,
  lists,
  children,
}: {
  products: Product[];
  lists: ShopLists;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ ...lists, products, byId: new Map(products.map((p) => [p.id, p])) }),
    [lists, products],
  );
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside CatalogProvider (app/layout.tsx)");
  return catalog;
}
