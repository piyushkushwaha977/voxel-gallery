"use server";

import { refresh, updateTag } from "next/cache";
import { adminOrError, invalid, invalidField, moveOne } from "@/lib/admin-action";
import { formValues, type FormState } from "@/lib/admin-form";
import { PRODUCTS_TAG } from "@/lib/catalog-data";
import { db } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { slugify } from "@/lib/slug";
import {
  DeleteCategorySchema,
  DeleteShortcutSchema,
  DeleteTagSchema,
  MoveInListSchema,
  SaveShortcutSchema,
  SaveTermSchema,
} from "@/lib/validation";

/*
 * The writes behind /admin/categories: categories, tags and the search shortcuts. Same
 * order as app/admin/actions.ts: an admin check, zod, Prisma, then updateTag. One tag
 * covers them all, PRODUCTS_TAG, because every cached product carries the names and
 * search words of its category and tags.
 */

type List = "category" | "tag" | "shortcut";

type Row = { id: string; name: string; position: number };

const byPosition = { orderBy: { position: "asc" } } as const;

/** One of the three lists, in order. */
async function rowsOf(list: List): Promise<Row[]> {
  if (list === "category") return db.category.findMany(byPosition);
  if (list === "tag") return db.tag.findMany(byPosition);
  return (await db.shortcut.findMany(byPosition)).map((s) => ({ ...s, name: s.label }));
}

const nextPosition = (rows: Row[]) => Math.max(0, ...rows.map((r) => r.position)) + 1;

/** Another entry with the same name, whatever the capitals. */
function nameTaken(rows: Row[], name: string, id: string | undefined): boolean {
  return rows.some((r) => r.id !== id && r.name.toLowerCase() === name.toLowerCase());
}

/** An address no other entry has: "lamps", or "lamps-2" when a renamed one still holds it. */
function freeId(rows: Row[], wanted: string): string {
  const taken = new Set(rows.map((r) => r.id));
  let id = wanted;
  for (let n = 2; taken.has(id); n++) id = `${wanted}-${n}`;
  return id;
}

/** Expires the shop's copy and redraws the admin page. */
function published(message: string): FormState {
  updateTag(PRODUCTS_TAG);
  refresh();
  return { status: "saved", message };
}

const isPrismaError = (err: unknown, ...codes: string[]) =>
  err instanceof Prisma.PrismaClientKnownRequestError && codes.includes(err.code);

/** Another admin got there first: the row is gone, or the name was just taken. */
function overtaken(err: unknown): FormState {
  if (isPrismaError(err, "P2002")) return invalidField("name", "That name was just taken");
  if (isPrismaError(err, "P2003", "P2025")) {
    return { status: "error", message: "The lists just changed. Reload the page and try again." };
  }
  throw err;
}

/** Creates a category or a tag, or changes the name and search words of one. */
export async function saveTerm(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = SaveTermSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { list, id, name, words } = parsed.data;

  const rows = await rowsOf(list);
  if (nameTaken(rows, name, id)) return invalidField("name", `There is already a ${list} with this name`);

  try {
    if (id) {
      const data = { name, words };
      if (list === "category") await db.category.update({ where: { id }, data });
      else await db.tag.update({ where: { id }, data });
      return published(`Saved ${name}.`);
    }

    const address = slugify(name, 40);
    if (!address) return invalidField("name", "Use some English letters or numbers: its address is made from them");
    // "All" is the shop's own first chip
    if (list === "category" && address === "all") return invalidField("name", "“All” is already the shop's own filter");

    const data = { id: freeId(rows, address), name, words, position: nextPosition(rows) };
    if (list === "category") await db.category.create({ data });
    else await db.tag.create({ data });
  } catch (err) {
    return overtaken(err);
  }
  return published(`Added ${name}. Customers see it once a visible piece uses it.`);
}

/**
 * Deletes a category. Its pieces, hidden ones too, move to another one in the same
 * transaction, so no piece is ever without a category; the database would refuse the
 * delete otherwise. The shortcuts that open it go with it (a cascade).
 */
export async function deleteCategory(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = DeleteCategorySchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "No such category." };
  const { id, moveTo } = parsed.data;

  const [rows, pieces] = await Promise.all([
    rowsOf("category"),
    db.product.count({ where: { categoryId: id } }),
  ]);
  const category = rows.find((c) => c.id === id);
  if (!category) return { status: "error", message: "This category no longer exists." };
  if (rows.length === 1) {
    return { status: "error", message: "This is the last category. Every piece needs one, so add another first." };
  }
  const target = rows.find((c) => c.id === moveTo && c.id !== id);
  if (pieces > 0 && !target) return invalidField("moveTo", "Pick where its pieces go");

  let moved = 0;
  try {
    if (target) {
      const [{ count }] = await db.$transaction([
        db.product.updateMany({ where: { categoryId: id }, data: { categoryId: target.id } }),
        db.category.delete({ where: { id } }),
      ]);
      moved = count;
    } else {
      await db.category.delete({ where: { id } });
    }
  } catch (err) {
    return overtaken(err);
  }
  return published(
    moved && target
      ? `Deleted ${category.name}. ${moved} ${moved === 1 ? "piece is" : "pieces are"} in ${target.name} now.`
      : `Deleted ${category.name}.`,
  );
}

/** Deletes a tag: it comes off its pieces, and the shortcuts that open it go with it. */
export async function deleteTag(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = DeleteTagSchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "No such tag." };
  try {
    const { name } = await db.tag.delete({ where: { id: parsed.data.id } });
    return published(`Deleted ${name}.`);
  } catch (err) {
    return overtaken(err);
  }
}

/** Creates a shortcut, or changes its text and what it opens. */
export async function saveShortcut(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = SaveShortcutSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { id, label, opens } = parsed.data;

  const rows = await rowsOf("shortcut");
  if (nameTaken(rows, label, id)) return invalidField("label", "There is already a shortcut with this text");

  const data = { label, ...opens };
  try {
    if (id) await db.shortcut.update({ where: { id }, data });
    else await db.shortcut.create({ data: { ...data, position: nextPosition(rows) } });
  } catch (err) {
    if (isPrismaError(err, "P2002")) return invalidField("label", "That text was just taken");
    return overtaken(err);
  }
  return published(id ? `Saved ${label}.` : `Added ${label}.`);
}

export async function deleteShortcut(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = DeleteShortcutSchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "No such shortcut." };
  try {
    const { label } = await db.shortcut.delete({ where: { id: parsed.data.id } });
    return published(`Deleted ${label}.`);
  } catch (err) {
    return overtaken(err);
  }
}

/**
 * Moves an entry one place in its list, which is the order customers see. Like
 * moveProduct, it numbers the whole list 1, 2, 3… again and writes only what changed.
 */
export async function moveInList(input: unknown): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = MoveInListSchema.safeParse(input);
  if (!parsed.success) return { status: "error", message: "No such entry." };
  const { list, id, direction } = parsed.data;

  const rows = await rowsOf(list);
  const from = rows.findIndex((r) => r.id === id);
  if (from === -1) return { status: "error", message: "It no longer exists." };
  const next = moveOne(rows, from, direction);
  if (!next) return { status: "saved", message: "It is already at the end." };

  const changed = next.flatMap((r, i) => (r.position === i + 1 ? [] : [{ id: r.id, position: i + 1 }]));
  try {
    await db.$transaction(
      changed.map(({ id, position }) => {
        const change = { where: { id }, data: { position } };
        if (list === "category") return db.category.update(change);
        if (list === "tag") return db.tag.update(change);
        return db.shortcut.update(change);
      }),
    );
  } catch (err) {
    return overtaken(err);
  }
  return published(`${rows[from].name} is now number ${next.indexOf(rows[from]) + 1}.`);
}
