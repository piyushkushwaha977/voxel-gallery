"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LIKE_STORAGE_KEY } from "@/lib/site-config";

/**
 * Likes are kept in this browser only — there is no backend.
 *
 * One module-level store serves every subscriber, so the glass button on a card and
 * the plain button in the product sheet stay in step. It is read through
 * useSyncExternalStore, which means the server and the first client render both see
 * an empty set and hydration matches; the stored set arrives immediately after.
 */
const EMPTY: ReadonlySet<string> = new Set<string>();

let store: ReadonlySet<string> | null = null;
const listeners = new Set<() => void>();

function readStored(): ReadonlySet<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(LIKE_STORAGE_KEY) || "[]");
    return new Set<string>(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set<string>();
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Cached, so repeated render-time reads return the same object. */
function getSnapshot(): ReadonlySet<string> {
  if (store === null) store = readStored();
  return store;
}

function publish(next: ReadonlySet<string>) {
  store = next;
  for (const fn of listeners) fn();
  try {
    localStorage.setItem(LIKE_STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
}

export function useLikes() {
  const liked = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  const toggle = useCallback((id: string) => {
    const next = new Set(getSnapshot());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    publish(next);
  }, []);

  const isLiked = useCallback((id: string) => liked.has(id), [liked]);

  /** The published count plus this visitor's own like. */
  const countFor = useCallback(
    (id: string, base: number) => base + (liked.has(id) ? 1 : 0),
    [liked],
  );

  return { isLiked, toggle, countFor };
}
