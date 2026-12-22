"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import { toast } from "sonner";
import { mergeLikesAction, setLikeAction } from "@/app/actions/likes";
import { LIKE_STORAGE_KEY } from "@/lib/site-config";

/**
 * Likes are the wishlist, and they live in the database (lib/likes.ts).
 *
 * One module-level store serves every subscriber, so the glass button on a card, the
 * plain button in the product sheet, the shelf's "Most liked" sort and the wishlist
 * page stay in step. It is filled once per visit from GET /api/likes (real counts for
 * everyone, plus your own likes when signed in) and again only when the visitor
 * signs in or out. It is read through useSyncExternalStore, so the server and the
 * first client render both see the empty state and hydration matches.
 *
 * Liking needs an account: signed out, the heart sends you to log in. Likes made in
 * this browser before accounts existed (localStorage) join the account on its first
 * load, then the local copy is cleared.
 */
type LikesState = {
  /** Whose state this is: a Clerk user id, "" for signed out, null before the first load. */
  owner: string | null;
  liked: ReadonlySet<string>;
  /** Real likes per slug, on top of each product's published sample count. */
  counts: Readonly<Record<string, number>>;
};

const EMPTY: LikesState = { owner: null, liked: new Set<string>(), counts: {} };

let state: LikesState = EMPTY;
const listeners = new Set<() => void>();

function publish(next: LikesState) {
  state = next;
  for (const fn of listeners) fn();
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => EMPTY;

/** The owner a load is under way for, so many subscribers start one request. */
let loadingFor: string | null = null;

function readLocalLikes(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LIKE_STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

async function load(owner: string) {
  if (loadingFor === owner) return;
  loadingFor = owner;
  try {
    if (owner) {
      const local = readLocalLikes();
      if (local.length) {
        await mergeLikesAction(local.slice(0, 200));
        try {
          localStorage.removeItem(LIKE_STORAGE_KEY);
        } catch {
          /* storage unavailable: the merge is idempotent anyway */
        }
      }
    }
    const res = await fetch("/api/likes", { cache: "no-store" });
    if (!res.ok) throw new Error(`GET /api/likes ${res.status}`);
    const data = (await res.json()) as { counts: Record<string, number>; liked: string[] };
    // A newer load (sign-in, sign-out) has started since: its answer wins.
    if (loadingFor !== owner) return;
    publish({ owner, liked: new Set(data.liked), counts: data.counts });
  } catch {
    // Leave the hearts as they were; the next sign-in change or visit tries again.
    if (loadingFor === owner) loadingFor = null;
  }
}

export function useLikes() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { isLoaded, userId } = useAuth();
  const clerk = useClerk();

  useEffect(() => {
    if (!isLoaded) return;
    const owner = userId ?? "";
    if (state.owner !== owner) void load(owner);
  }, [isLoaded, userId]);

  /**
   * Likes or unlikes a piece. Returns false when nothing was liked: Clerk has not
   * loaded yet, or the visitor is signed out and is sent to log in instead.
   */
  const toggle = useCallback(
    (id: string): boolean => {
      if (!isLoaded) return false;
      if (!userId) {
        // /login, with redirect_url set so signing in brings them back to this page
        void clerk.redirectToSignIn({ redirectUrl: window.location.href });
        return false;
      }

      const before = state;
      const wasLiked = before.liked.has(id);
      const liked = new Set(before.liked);
      if (wasLiked) liked.delete(id);
      else liked.add(id);
      const real = (before.counts[id] ?? 0) + (wasLiked ? -1 : 1);
      publish({ ...before, liked, counts: { ...before.counts, [id]: Math.max(0, real) } });

      setLikeAction({ slug: id, liked: !wasLiked })
        .then((res) => {
          if (!res.ok) throw new Error("No such piece");
        })
        .catch(() => {
          // Put back this one piece, keeping any other change made since.
          const now = state;
          const back = new Set(now.liked);
          if (wasLiked) back.add(id);
          else back.delete(id);
          publish({ ...now, liked: back, counts: { ...now.counts, [id]: before.counts[id] ?? 0 } });
          toast.error("That like didn't save. Try again in a moment.");
        });
      return true;
    },
    [isLoaded, userId, clerk],
  );

  const isLiked = useCallback((id: string) => snap.liked.has(id), [snap]);

  /** The published count plus everyone's real likes, yours included. */
  const countFor = useCallback(
    (id: string, base: number) => base + (snap.counts[id] ?? 0),
    [snap],
  );

  /** True once the likes for the current visitor have arrived. */
  const ready = snap.owner !== null && isLoaded && snap.owner === (userId ?? "");

  return { isLiked, toggle, countFor, ready };
}
