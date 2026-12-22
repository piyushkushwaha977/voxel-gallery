"use client";

import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/lib/products";

type Catalog = {
  /** Every product, in shelf order. */
  products: Product[];
  byId: ReadonlyMap<string, Product>;
};

const CatalogContext = createContext<Catalog | null>(null);

/**
 * The product list for client components: the header's search, the shelf and the
 * product sheet. The root layout reads it once from the cached catalogue
 * (lib/catalog-data.ts) and hands it down here, so no client component imports
 * product data and none fetches it.
 */
export function CatalogProvider({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ products, byId: new Map(products.map((p) => [p.id, p])) }),
    [products],
  );
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog must be used inside CatalogProvider (app/layout.tsx)");
  return catalog;
}
