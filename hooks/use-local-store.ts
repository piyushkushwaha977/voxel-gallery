"use client";

import { useSyncExternalStore } from "react";

/**
 * A small value kept in localStorage and shared by every component that reads it,
 * the same way hooks/use-likes.ts works: read through useSyncExternalStore, so the
 * server and the first client render both see `fallback` and hydration matches.
 */
export function createLocalStore<T>(
  key: string,
  fallback: T,
  /** Turns whatever was stored into a valid value, or `fallback`. */
  parse: (raw: unknown) => T,
) {
  let value: T | null = null;
  const listeners = new Set<() => void>();

  const get = (): T => {
    if (value === null) {
      try {
        value = parse(JSON.parse(localStorage.getItem(key) ?? "null"));
      } catch {
        value = fallback;
      }
    }
    return value;
  };

  const set = (next: T) => {
    value = next;
    for (const fn of listeners) fn();
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage unavailable: it lasts for this visit */
    }
  };

  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  };

  const use = (): T => useSyncExternalStore(subscribe, get, () => fallback);

  return { get, set, use };
}
