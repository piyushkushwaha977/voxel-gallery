"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { adminOrError, invalid, invalidField, moveOne } from "@/lib/admin-action";
import { HERO_TAG, PRODUCTS_TAG } from "@/lib/catalog-data";
import { cloudinaryReason, deleteUpload, prepareClip } from "@/lib/cloudinary";
import { VISIBILITY_TAG } from "@/lib/likes";
import { SETTINGS_TAG } from "@/lib/settings-data";
import { db } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { formValues, type FormState } from "@/lib/admin-form";
import { missingUploads } from "@/lib/uploads";
import { syncAllUsers } from "@/lib/users";
import {
  CreateProductSchema,
  DeleteProductSchema,
  HeroPhotoSchema,
  MoveProductSchema,
  SetRoleSchema,
  SettingsSchema,
  UpdateProductSchema,
} from "@/lib/validation";

/*
 * The admin panel's writes. A Server Action is a public POST endpoint, so every one
 * starts by asking for an admin (a session-token read, no query) and parses its form
 * with zod before it touches the database. After a write the shop's cached catalogue
 * is expired (updateTag), so every page shows the change on its next view.
 *
 * Uploads that a save replaces or drops, or that belonged to a deleted piece, are
 * removed from Cloudinary. Only uploads: the local files under public are never touched.
 */

/**
 * Deletes an upload the database no longer points at. A failure is logged, never fatal:
 * the file then shows up at /admin/storage.
 */
async function dropUpload(
  publicId: string | null | undefined,
  kind: "image" | "video" = "image",
): Promise<void> {
  if (!publicId) return;
  try {
    await deleteUpload(publicId, kind);
  } catch (err) {
    console.error("Could not delete a replaced Cloudinary upload:", publicId, cloudinaryReason(err));
  }
}

/**
 * A form left open in an old tab can name an upload that another save, or the clean-up at
 * /admin/storage, has deleted since. Says so on the field, before anything is written.
 * `had` is what the piece uses already, which needs no asking.
 */
async function goneFromCloudinary(
  d: Pick<ProductInput, "imageId" | "photos" | "video">,
  had: ReadonlySet<string>,
): Promise<FormState | null> {
  const videoId = d.video && "videoId" in d.video ? d.video.videoId : null;
  const photoIds = d.photos.map((ph) => ("imageId" in ph ? ph.imageId : null));
  const isNew = (id: string | null | undefined): id is string => Boolean(id) && !had.has(id!);
  const missing = await missingUploads([
    ...[d.imageId, ...photoIds].filter(isNew).map((id) => ({ id, kind: "image" as const })),
    ...[videoId].filter(isNew).map((id) => ({ id, kind: "video" as const })),
  ]);
  if (!missing.size) return null;

  if (d.imageId && missing.has(d.imageId)) {
    return invalidField("imageId", "This photo has been deleted since. Upload it again");
  }
  const photo = photoIds.findIndex((id) => id && missing.has(id));
  if (photo !== -1) {
    return invalidField("photos", `Photo ${photo + 1} has been deleted since. Remove it and upload it again`);
  }
  return invalidField("video", "This video has been deleted since. Upload it again");
}

/** Gets a new clip ready to play. Without it the clip still works, only slower at first. */
async function warmClip(publicId: string): Promise<void> {
  try {
    await prepareClip(publicId);
  } catch (err) {
    console.error("Could not prepare an uploaded clip:", publicId, cloudinaryReason(err));
  }
}

type ProductInput = z.infer<typeof UpdateProductSchema>;

/** The extra photos as rows, numbered in the order the form sent them. */
function photoRows(photos: ProductInput["photos"]) {
  return photos.map((ph, i) => ({
    position: i + 1,
    alt: ph.alt,
    imageId: "imageId" in ph ? ph.imageId : null,
    file: "file" in ph ? ph.file : null,
  }));
}

/** The editable columns, shared by create and update. */
function productColumns(d: ProductInput) {
  return {
    title: d.title,
    categoryId: d.category,
    kind: d.kind,
    price: d.price,
    blurb: d.blurb,
    description: d.description,
    alt: d.alt,
    bg: d.bg,
    accent: d.accent,
    boxTop: d.boxTop,
    boxBottom: d.boxBottom,
    boxLeft: d.boxLeft,
    boxRight: d.boxRight,
    heightMm: d.heightMm,
    base: d.base,
    material: d.material,
    layerMm: d.layerMm,
    printMins: d.printMins,
    used: d.used,
    finish: d.finish,
    lead: d.lead,
    hidden: d.hidden,
  };
}

/* ---------- products ---------- */

/**
 * The form was drawn from the lists as they were then. If a category or a tag has been
 * deleted since, say so on the field, before anything is written.
 */
async function goneFromLists(d: ProductInput): Promise<FormState | null> {
  const [category, tags] = await Promise.all([
    db.category.count({ where: { id: d.category } }),
    db.tag.count({ where: { id: { in: d.tags } } }),
  ]);
  if (!category) return invalidField("category", "This category was deleted. Reload the page and pick another");
  if (tags !== d.tags.length) return invalidField("tags", "One of these tags was deleted. Reload the page");
  return null;
}

const tagRefs = (d: ProductInput) => d.tags.map((id) => ({ id }));

/** The same, for one deleted in the moment between that check and the write. */
function listRowGone(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && (err.code === "P2003" || err.code === "P2025")
  );
}

const LISTS_CHANGED: FormState = {
  status: "error",
  message: "The categories or tags just changed. Reload the page and save again.",
};

/** A built-in file can stay on the piece that came with it, and go nowhere else. */
function notItsOwn(): FormState {
  return {
    status: "error",
    message: "A photo or the video is no longer on this piece. Reload the page and try again.",
  };
}

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = CreateProductSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  if (d.photos.some((ph) => "file" in ph) || (d.video && "file" in d.video)) return notItsOwn();

  if (await db.product.findUnique({ where: { slug: d.slug }, select: { id: true } })) {
    return invalidField("slug", "Another piece already uses this slug");
  }
  const gone = (await goneFromLists(d)) ?? (await goneFromCloudinary(d, new Set()));
  if (gone) return gone;

  // The next catalogue number after the highest, and the last place on the shelf.
  const [numbers, last] = await Promise.all([
    db.product.findMany({ select: { no: true } }),
    db.product.findFirst({ orderBy: { position: "desc" }, select: { position: true } }),
  ]);
  const highest = Math.max(0, ...numbers.map((r) => Number.parseInt(r.no, 10) || 0));

  try {
    await db.product.create({
      data: {
        ...productColumns(d),
        slug: d.slug,
        no: String(highest + 1).padStart(3, "0"),
        position: (last?.position ?? 0) + 1,
        baseLikes: 0,
        img: null,
        imageId: d.imageId,
        videoId: d.video && "videoId" in d.video ? d.video.videoId : null,
        videoAlt: d.video?.alt ?? null,
        tags: { connect: tagRefs(d) },
        photos: { create: photoRows(d.photos) },
      },
    });
  } catch (err) {
    if (listRowGone(err)) return LISTS_CHANGED;
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { status: "error", message: "That slug or catalogue number was just taken. Save again." };
    }
    throw err;
  }
  if (d.video && "videoId" in d.video) await warmClip(d.video.videoId);

  updateTag(PRODUCTS_TAG);
  redirect(`/admin/products?created=${d.slug}`);
}

export async function updateProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = UpdateProductSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;

  const current = await db.product.findUnique({
    where: { slug: d.slug },
    select: {
      id: true,
      imageId: true,
      videoFile: true,
      videoPoster: true,
      videoId: true,
      hidden: true,
      heroSlide: { select: { position: true } },
      photos: { select: { file: true, imageId: true } },
    },
  });
  if (!current) return { status: "error", message: "This piece no longer exists." };
  if (d.hidden && current.heroSlide) {
    return {
      status: "error",
      message: `This piece is hero slide ${current.heroSlide.position}. The hero's six pieces can't be hidden.`,
    };
  }

  const ownFiles = new Set(current.photos.map((ph) => ph.file));
  if (d.photos.some((ph) => "file" in ph && !ownFiles.has(ph.file))) return notItsOwn();
  if (d.video && "file" in d.video && d.video.file !== current.videoFile) return notItsOwn();

  const had = [current.imageId, current.videoId, ...current.photos.map((ph) => ph.imageId)];
  const gone =
    (await goneFromLists(d)) ??
    (await goneFromCloudinary(d, new Set(had.filter((id) => id !== null))));
  if (gone) return gone;

  const newPhoto = d.imageId && d.imageId !== current.imageId ? d.imageId : null;
  const videoId = d.video && "videoId" in d.video ? d.video.videoId : null;
  const keepsFile = d.video !== null && "file" in d.video;

  // The list is replaced as a whole, in one transaction with the piece: it is either
  // the new list or the old one, never half of each.
  try {
    await db.$transaction([
      db.productPhoto.deleteMany({ where: { productId: current.id } }),
      db.product.update({
        where: { id: current.id },
        data: {
          ...productColumns(d),
          ...(newPhoto ? { imageId: newPhoto, img: null } : {}),
          videoId,
          videoFile: keepsFile ? current.videoFile : null,
          videoPoster: keepsFile ? current.videoPoster : null,
          videoAlt: d.video?.alt ?? null,
          tags: { set: tagRefs(d) },
          photos: { create: photoRows(d.photos) },
        },
      }),
    ]);
  } catch (err) {
    if (listRowGone(err)) return LISTS_CHANGED;
    throw err;
  }

  // Only now that the database has let go of them: the uploads this save replaced.
  const kept = new Set(d.photos.flatMap((ph) => ("imageId" in ph ? [ph.imageId] : [])));
  await Promise.all([
    newPhoto ? dropUpload(current.imageId) : null,
    ...current.photos.map((ph) => (ph.imageId && !kept.has(ph.imageId) ? dropUpload(ph.imageId) : null)),
    current.videoId !== videoId ? dropUpload(current.videoId, "video") : null,
    videoId && videoId !== current.videoId ? warmClip(videoId) : null,
  ]);

  updateTag(PRODUCTS_TAG);
  if (d.hidden !== current.hidden) updateTag(VISIBILITY_TAG);
  refresh();
  return {
    status: "saved",
    message: d.hidden
      ? "Saved. It is hidden from the shop."
      : "Saved. Every page shows it on its next view.",
  };
}

export async function deleteProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = DeleteProductSchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "No such piece." };
  const { slug } = parsed.data;

  const product = await db.product.findUnique({
    where: { slug },
    select: {
      id: true,
      imageId: true,
      videoId: true,
      heroSlide: { select: { position: true } },
      photos: { select: { imageId: true } },
    },
  });
  if (!product) return { status: "error", message: "This piece no longer exists." };
  if (product.heroSlide) {
    return {
      status: "error",
      message: `This piece is hero slide ${product.heroSlide.position}. The hero's six pieces can't be deleted.`,
    };
  }

  try {
    // Its extra photos and its likes go with it (cascades).
    await db.product.delete({ where: { id: product.id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { status: "error", message: "This piece is on the hero, which can't lose a slide." };
    }
    throw err;
  }
  await Promise.all([
    ...[product.imageId, ...product.photos.map((p) => p.imageId)].map((id) => dropUpload(id)),
    dropUpload(product.videoId, "video"),
  ]);

  updateTag(PRODUCTS_TAG);
  redirect(`/admin/products?deleted=${slug}`);
}

/**
 * Moves a piece one place along the shelf, the order the home page and Explore show.
 * The whole shelf is numbered 1, 2, 3… again as it goes, which closes the gaps that
 * deleted pieces leave; only the rows whose number changes are written.
 */
export async function moveProduct(input: unknown): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = MoveProductSchema.safeParse(input);
  if (!parsed.success) return { status: "error", message: "No such piece." };
  const { slug, direction } = parsed.data;

  const shelf = await db.product.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, slug: true, title: true, position: true },
  });
  const from = shelf.findIndex((p) => p.slug === slug);
  if (from === -1) return { status: "error", message: "This piece no longer exists." };
  const next = moveOne(shelf, from, direction);
  if (!next) return { status: "saved", message: "It is already at the end." };

  await db.$transaction(
    next.flatMap((p, i) =>
      p.position === i + 1
        ? []
        : [db.product.update({ where: { id: p.id }, data: { position: i + 1 } })],
    ),
  );

  updateTag(PRODUCTS_TAG);
  refresh();
  return {
    status: "saved",
    message: `${shelf[from].title} is now number ${next.indexOf(shelf[from]) + 1} on the shelf.`,
  };
}

/* ---------- the hero ---------- */

/**
 * Replaces one slide's photo, and sets the piece's box in it and the backdrop. The
 * only change a slide ever takes: there is no way to add, remove or reorder slides.
 */
export async function replaceHeroPhoto(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = HeroPhotoSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;

  const slide = await db.heroSlide.findUnique({
    where: { position: d.position },
    select: { id: true, imageId: true },
  });
  if (!slide) return { status: "error", message: "There is no such slide." };

  const newPhoto = d.imageId && d.imageId !== slide.imageId ? d.imageId : null;
  if (newPhoto && (await missingUploads([{ id: newPhoto, kind: "image" }])).size) {
    return invalidField("imageId", "This photo has been deleted since. Upload it again");
  }
  await db.heroSlide.update({
    where: { id: slide.id },
    data: {
      bg: d.bg,
      boxTop: d.boxTop,
      boxBottom: d.boxBottom,
      boxLeft: d.boxLeft,
      boxRight: d.boxRight,
      ...(newPhoto ? { imageId: newPhoto, img: null } : {}),
    },
  });
  if (newPhoto) await dropUpload(slide.imageId);

  updateTag(HERO_TAG);
  refresh();
  return { status: "saved", message: "Saved. The hero shows it on its next view." };
}

/* ---------- settings ---------- */

/** Saves the shop's settings: one row, always there (the migration inserted it). */
export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = SettingsSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);

  await db.shopSettings.update({ where: { id: 1 }, data: parsed.data });

  updateTag(SETTINGS_TAG);
  refresh();
  return { status: "saved", message: "Saved. Every contact button now uses these details." };
}

/* ---------- users ---------- */

/**
 * Makes someone an admin or a client. Clerk is the authority, so its metadata is
 * written first and the database copy after; the person's session token carries the
 * new role from its next refresh, within about a minute.
 */
export async function setUserRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = SetRoleSchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "That is not a user or a role." };
  const d = parsed.data;

  const target = await db.user.findUnique({ where: { clerkId: d.clerkId }, select: { role: true } });
  if (!target) return { status: "error", message: "Not in the list any more. Sync from Clerk, then try again." };
  if (target.role === d.role) return { status: "saved", message: "Nothing to change." };

  if (target.role === "admin") {
    const admins = await db.user.count({ where: { role: "admin" } });
    if (admins <= 1) {
      return { status: "error", message: "This is the last admin. Make someone else an admin first." };
    }
  }

  const client = await clerkClient();
  await client.users.updateUserMetadata(d.clerkId, { publicMetadata: { role: d.role } });
  await db.user.update({ where: { clerkId: d.clerkId }, data: { role: d.role } });

  refresh();
  return {
    status: "saved",
    message: `Now ${d.role === "admin" ? "an admin" : "a client"}. Their session picks it up within about a minute.`,
  };
}

/** Copies every Clerk user into the table, for anyone the webhook has not delivered. */
export async function syncUsers(): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const { synced, removed } = await syncAllUsers();
  refresh();
  return {
    status: "saved",
    message: `Synced ${synced} ${synced === 1 ? "user" : "users"} from Clerk${removed ? `, removed ${removed} no longer there` : ""}.`,
  };
}
