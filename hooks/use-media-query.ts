"use client";

import { useCallback, useSyncExternalStore } from "react";

import { WIDE_MQ } from "@/lib/breakpoints";

const neverChanges = () => () => {};

/**
 * True once React has taken over on the client. Useful for the few spots that must
 * not render a client-only value until hydration has happened.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}

/**
 * Reads a media query as an external store, so it needs no state-in-effect and
 * reports false on the server, which is what the first client render also sees.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True once the viewport is wide enough for the slicer's 4:3 crop. */
export function useIsWide(): boolean {
  return useMediaQuery(WIDE_MQ);
}

/** Touch devices get ig.me DM links, which do not work on Instagram's website. */
export function useIsTouch(): boolean {
  return useMediaQuery("(hover: none) and (pointer: coarse)");
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
