"use client";

import { useCallback } from "react";
import { RECENT_SEARCH_KEY } from "@/lib/site-config";
import { createLocalStore } from "./use-local-store";

const LIMIT = 5;
const EMPTY: string[] = [];

const store = createLocalStore<string[]>(RECENT_SEARCH_KEY, EMPTY, (raw) =>
  Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(0, LIMIT) : EMPTY,
);

/** The last few searches in this browser, newest first. */
export function useRecentSearches() {
  const recent = store.use();

  const remember = useCallback((q: string) => {
    const clean = q.replace(/\s+/g, " ").trim();
    if (!clean) return;
    const rest = store.get().filter((x) => x.toLowerCase() !== clean.toLowerCase());
    store.set([clean, ...rest].slice(0, LIMIT));
  }, []);

  const clear = useCallback(() => store.set(EMPTY), []);

  return { recent, remember, clear };
}
