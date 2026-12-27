import "server-only";
import { cloudinaryReason, getCloudinary } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { UPLOAD_FOLDERS, UPLOAD_ROOT } from "@/lib/validation";

/**
 * What this shop keeps on Cloudinary, compared with what its database uses.
 *
 * A save already deletes the uploads it replaces (app/admin/actions.ts). What is left
 * over comes from a form that was closed, or a photo swapped, before a save, and from a
 * delete that failed. /admin/storage lists those and deletes them.
 *
 * Listing and usage are Cloudinary's Admin API, which allows 500 requests an hour on the
 * free plan; a look at the page takes three.
 */
export type UploadKind = "image" | "video";

export type Upload = {
  /** Cloudinary's public id, folder included. */
  id: string;
  kind: UploadKind;
  bytes: number;
  uploadedAt: Date;
};

/** A younger file may belong to a form that is still open, so it is never deleted. */
export const SETTLED_AFTER_HOURS = 24;

const KINDS: readonly UploadKind[] = ["image", "video"];
const FOLDERS = Object.values(UPLOAD_FOLDERS).map((folder) => `${folder}/`);

/** An image and a video can share a public id, so a file is named by both. */
const keyOf = (kind: UploadKind, id: string) => `${kind}:${id}`;

type ListedResource = { public_id: string; bytes: number; created_at: string };

async function listKind(kind: UploadKind): Promise<Upload[]> {
  const found: Upload[] = [];
  let next: string | undefined;
  do {
    const page: { resources: ListedResource[]; next_cursor?: string } =
      await getCloudinary().api.resources({
        type: "upload",
        resource_type: kind,
        prefix: `${UPLOAD_ROOT}/`, // one listing covers all four folders
        max_results: 500,
        ...(next ? { next_cursor: next } : {}),
      });
    for (const r of page.resources) {
      found.push({ id: r.public_id, kind, bytes: r.bytes, uploadedAt: new Date(r.created_at) });
    }
    next = page.next_cursor;
  } while (next);
  return found.filter((file) => FOLDERS.some((folder) => file.id.startsWith(folder)));
}

/** Every upload some row points at. A new column that holds a public id belongs here. */
async function usedKeys(): Promise<Set<string>> {
  const [products, photos, slides] = await Promise.all([
    db.product.findMany({ select: { imageId: true, videoId: true } }),
    db.productPhoto.findMany({ where: { imageId: { not: null } }, select: { imageId: true } }),
    db.heroSlide.findMany({ where: { imageId: { not: null } }, select: { imageId: true } }),
  ]);
  const used = new Set<string>();
  for (const { imageId } of [...products, ...photos, ...slides]) {
    if (imageId) used.add(keyOf("image", imageId));
  }
  for (const { videoId } of products) if (videoId) used.add(keyOf("video", videoId));
  return used;
}

export type SortedUploads = {
  used: Upload[];
  /** Used by nothing and old enough to delete, oldest first. */
  removable: Upload[];
  /** Used by nothing, but young enough to belong to an open form. */
  recent: Upload[];
  /**
   * There are files and the database uses none of them. That is not a shop with a lot of
   * waste, it is a database that belongs to other files, so nothing is removable.
   */
  wrongDatabase: boolean;
};

export function sortUploads(files: Upload[], used: ReadonlySet<string>, now: Date): SortedUploads {
  const inUse = files.filter((f) => used.has(keyOf(f.kind, f.id)));
  const unused = files
    .filter((f) => !used.has(keyOf(f.kind, f.id)))
    .sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime());
  const cutoff = now.getTime() - SETTLED_AFTER_HOURS * 3_600_000;
  // written so that an unreadable date counts as recent, never as old
  const settled = (f: Upload) => f.uploadedAt.getTime() <= cutoff;
  const wrongDatabase = files.length > 0 && inUse.length === 0;
  return {
    used: inUse,
    removable: wrongDatabase ? [] : unused.filter(settled),
    recent: wrongDatabase ? unused : unused.filter((f) => !settled(f)),
    wrongDatabase,
  };
}

/**
 * The state right now. Cloudinary is asked first and the database second, so a piece
 * saved in between counts as using its photo.
 */
export async function readUploads(): Promise<SortedUploads> {
  const files = (await Promise.all(KINDS.map(listKind))).flat();
  return sortUploads(files, await usedKeys(), new Date());
}

/** How much of this month's Cloudinary allowance is used, in percent, if it says. */
export async function readAllowance(): Promise<number | null> {
  const usage: { credits?: { used_percent?: number } } = await getCloudinary().api.usage();
  return usage.credits?.used_percent ?? null;
}

/**
 * Which of these uploads are gone from Cloudinary. A save asks this about the files it is
 * about to start using: a form left open in an old tab can still name one that has been
 * deleted since. If Cloudinary cannot say, nothing counts as gone and the save goes on;
 * better a rare broken photo than a shop that cannot be edited.
 */
export async function missingUploads(
  wanted: { id: string; kind: UploadKind }[],
): Promise<Set<string>> {
  const missing = await Promise.all(
    KINDS.map(async (kind) => {
      const ids = wanted.filter((w) => w.kind === kind).map((w) => w.id);
      if (!ids.length) return [];
      try {
        const { resources } = await getCloudinary().api.resources_by_ids(ids, {
          resource_type: kind,
          type: "upload",
        });
        const there = new Set(resources.map((r: { public_id: string }) => r.public_id));
        return ids.filter((id) => !there.has(id));
      } catch (err) {
        console.error("Could not check that new uploads exist:", cloudinaryReason(err));
        return [];
      }
    }),
  );
  return new Set(missing.flat());
}
