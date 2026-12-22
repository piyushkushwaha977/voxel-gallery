"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useCatalog } from "@/components/catalog-provider";
import { ProductSheet } from "@/components/shelf/product-sheet";

type SheetApi = {
  /** id of the piece on show, or null when the sheet is closed */
  openId: string | null;
  open: (id: string) => void;
  close: () => void;
  step: (delta: number) => void;
};

const Ctx = createContext<SheetApi | null>(null);

export function useProductSheet(): SheetApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProductSheet must be used inside ProductSheetProvider");
  return ctx;
}

/** The sheet if this page has one, or null on pages without it (explore, product). */
export function useOptionalProductSheet(): SheetApi | null {
  return useContext(Ctx);
}

const HASH_PREFIX = "#piece-";

/**
 * One sheet serves the whole page: the shelf cards, the hero's "View details" and
 * a #piece-<id> link all drive the same dialog, so it also owns the deep link.
 */
export function ProductSheetProvider({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { products, byId } = useCatalog();

  const open = useCallback((id: string) => {
    if (!byId.has(id)) return;
    setOpenId(id);
    if (window.location.hash !== `${HASH_PREFIX}${id}`) {
      try {
        window.location.hash = `piece-${id}`;
      } catch {
        /* hash not available */
      }
    }
  }, [byId]);

  const close = useCallback(() => {
    setOpenId(null);
    if (window.location.hash.startsWith(HASH_PREFIX)) {
      try {
        history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search,
        );
      } catch {
        /* ignore */
      }
    }
  }, []);

  const step = useCallback((delta: number) => {
    setOpenId((current) => {
      if (!current) return current;
      const i = products.findIndex((p) => p.id === current);
      const next = products[(i + delta + products.length) % products.length].id;
      try {
        window.location.replace(`${HASH_PREFIX}${next}`);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [products]);

  /* Opening the page on #piece-<id>, and the back button, both land here. */
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1);
      if (h.startsWith("piece-")) {
        const id = h.slice(6);
        if (byId.has(id)) setOpenId(id);
      } else {
        setOpenId(null);
      }
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [byId]);

  const api = useMemo<SheetApi>(
    () => ({ openId, open, close, step }),
    [openId, open, close, step],
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <ProductSheet />
    </Ctx.Provider>
  );
}
