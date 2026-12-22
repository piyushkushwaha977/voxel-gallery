"use server";

import { updateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addLikes, LIKE_COUNTS_TAG, likesTagFor, setLike } from "@/lib/likes";
import { MergeLikesSchema, SetLikeSchema } from "@/lib/validation";

/*
 * The wishlist's two writes. Server Actions are public POST endpoints, so each one
 * checks the caller (a session-token read, no query) and parses its input with zod
 * before touching the database. A signed-out caller gets an error, which the like
 * button turns back into its previous state.
 */

/** Likes or unlikes one piece; `liked` is the state wanted, so a retry is harmless. */
export async function setLikeAction(input: unknown): Promise<{ ok: boolean }> {
  const viewer = await requireUser();
  const { slug, liked } = SetLikeSchema.parse(input);
  const ok = await setLike(viewer.clerkId, slug, liked);
  // This user's list and everyone's counts are stale now; the next read rebuilds them.
  updateTag(likesTagFor(viewer.clerkId));
  updateTag(LIKE_COUNTS_TAG);
  return { ok };
}

/** Moves the likes a visitor made in this browser before signing in into the account. */
export async function mergeLikesAction(input: unknown): Promise<void> {
  const viewer = await requireUser();
  const slugs = MergeLikesSchema.parse(input);
  await addLikes(viewer.clerkId, slugs);
  updateTag(likesTagFor(viewer.clerkId));
  updateTag(LIKE_COUNTS_TAG);
}
