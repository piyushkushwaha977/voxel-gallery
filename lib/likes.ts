import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { getViewer } from "@/lib/auth";
import { createUserFromClerk } from "@/lib/users";

/**
 * Likes, which are the wishlist: liking a piece puts it on your wishlist.
 *
 * Reads are cached: everyone's counts under one tag, each user's own list under a
 * tag of its own. The like actions (app/actions/likes.ts) expire both after a write,
 * so a page view or a /api/likes call normally costs no query at all.
 */
export const LIKE_COUNTS_TAG = "like-counts";
export const likesTagFor = (clerkId: string) => `likes:${clerkId}`;

/**
 * On every read below: they all leave hidden pieces out, so that a piece's address is
 * not given away while it is off the shop. Hiding or showing one expires this tag. The
 * likes themselves stay in the table and come back with the piece.
 */
export const VISIBILITY_TAG = "product-visibility";

/** Real likes per product slug, on top of each product's published sample count. */
export async function getLikeCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheTag(LIKE_COUNTS_TAG, VISIBILITY_TAG);
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { hidden: false },
    select: { slug: true, _count: { select: { likes: true } } },
  });
  return Object.fromEntries(
    rows.filter((r) => r._count.likes > 0).map((r) => [r.slug, r._count.likes]),
  );
}

/**
 * One user's liked slugs, newest first. Not exported: callers go through
 * getMyLikedSlugs(), which takes the id from the session, so no code path can ask
 * for someone else's list by passing a different id.
 */
async function likedSlugsFor(clerkId: string): Promise<string[]> {
  "use cache";
  cacheTag(likesTagFor(clerkId), VISIBILITY_TAG);
  cacheLife("hours");
  const rows = await db.like.findMany({
    where: { user: { clerkId }, product: { hidden: false } },
    orderBy: { createdAt: "desc" },
    select: { product: { select: { slug: true } } },
  });
  return rows.map((r) => r.product.slug);
}

/** The signed-in user's liked slugs, or none when signed out. */
export async function getMyLikedSlugs(): Promise<string[]> {
  const viewer = await getViewer();
  return viewer ? likedSlugsFor(viewer.clerkId) : [];
}

function isPrismaError(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

/**
 * Saves (`liked`) or removes one like. Idempotent, so a double click or a retry
 * lands in the same state. Returns false when there is no such product, or it is hidden.
 *
 * The like connects to the user row by Clerk id. If that row is missing, because the
 * user signed up moments ago and Clerk's webhook has not arrived yet, the user is
 * copied from Clerk and the write tried again; otherwise it costs nothing extra.
 */
export async function setLike(clerkId: string, slug: string, liked: boolean): Promise<boolean> {
  if (!liked) {
    await db.like.deleteMany({ where: { user: { clerkId }, product: { slug } } });
    return true;
  }

  const create = () =>
    db.like.create({
      data: { user: { connect: { clerkId } }, product: { connect: { slug, hidden: false } } },
    });
  try {
    await create();
    return true;
  } catch (err) {
    if (isPrismaError(err, "P2002")) return true; // already liked
    if (!isPrismaError(err, "P2025")) throw err; // P2025: a record to connect is missing
  }

  const product = await db.product.findUnique({
    where: { slug, hidden: false },
    select: { id: true },
  });
  if (!product) return false;
  await createUserFromClerk(clerkId);
  try {
    await create();
  } catch (err) {
    if (!isPrismaError(err, "P2002")) throw err;
  }
  return true;
}

/** Adds every known slug in one go (the likes a visitor made before signing in). */
export async function addLikes(clerkId: string, slugs: string[]): Promise<void> {
  if (!slugs.length) return;
  const products = await db.product.findMany({
    where: { slug: { in: slugs }, hidden: false },
    select: { id: true },
  });
  if (!products.length) return;
  const user =
    (await db.user.findUnique({ where: { clerkId }, select: { id: true } })) ??
    (await createUserFromClerk(clerkId));
  await db.like.createMany({
    data: products.map((p) => ({ userId: user.id, productId: p.id })),
    skipDuplicates: true,
  });
}
