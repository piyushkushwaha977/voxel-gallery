import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { cloudinaryReason } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { readAllowance, readUploads } from "@/lib/uploads";

/**
 * What the admin pages read. Uncached on purpose: the admin should see the database
 * as it is, not the shop's cached catalogue. Each read asks for an admin first; the
 * proxy has already turned everyone else away, so this is the second check, and it
 * reads the session token only.
 *
 * connection() keeps these reads to real visits: Next also renders a page ahead of time
 * for a link on screen, and a database connection opened there is logged as an error.
 */
async function adminOnly() {
  await connection();
  try {
    return await requireAdmin();
  } catch {
    notFound();
  }
}

export async function getAdminOverview() {
  await adminOnly();
  const [products, categories, tags, slides, users, admins, likes] = await Promise.all([
    db.product.count(),
    db.category.count(),
    db.tag.count(),
    db.heroSlide.count(),
    db.user.count(),
    db.user.count({ where: { role: "admin" } }),
    db.like.count(),
  ]);
  return { products, categories, tags, slides, users, admins, likes };
}

export async function listAdminProducts() {
  await adminOnly();
  return db.product.findMany({
    orderBy: { position: "asc" },
    select: {
      slug: true,
      no: true,
      title: true,
      category: { select: { id: true, name: true } },
      price: true,
      img: true,
      imageId: true,
      bg: true,
      baseLikes: true,
      hidden: true,
      heroSlide: { select: { position: true } },
      _count: { select: { likes: true } },
    },
  });
}

export async function getAdminProduct(slug: string) {
  await adminOnly();
  return db.product.findUnique({
    where: { slug },
    include: {
      tags: { select: { id: true } },
      heroSlide: { select: { position: true } },
      photos: { orderBy: { position: "asc" }, select: { file: true, imageId: true, alt: true } },
    },
  });
}

/** The categories and tags the product form offers, in their order. */
export async function listCategoriesAndTags() {
  await adminOnly();
  const [categories, tags] = await Promise.all([
    db.category.findMany({ orderBy: { position: "asc" }, select: { id: true, name: true } }),
    db.tag.findMany({ orderBy: { position: "asc" }, select: { id: true, name: true } }),
  ]);
  return { categories, tags };
}

/**
 * Everything /admin/categories shows: the three lists with how many pieces use each
 * entry, hidden ones included, and whether customers see it (a visible piece answers to
 * it, the rule listsInUse applies in the shop).
 */
export async function getAdminLists() {
  await adminOnly();
  const [categories, tags, shortcuts, products] = await Promise.all([
    db.category.findMany({ orderBy: { position: "asc" } }),
    db.tag.findMany({ orderBy: { position: "asc" } }),
    db.shortcut.findMany({ orderBy: { position: "asc" } }),
    db.product.findMany({
      select: { hidden: true, price: true, categoryId: true, tags: { select: { id: true } } },
    }),
  ]);
  type Row = (typeof products)[number];
  const inCategory = (id: string) => (p: Row) => p.categoryId === id;
  const withTag = (id: string) => (p: Row) => p.tags.some((t) => t.id === id);
  const use = (match: (p: Row) => boolean) => {
    const pieces = products.filter(match);
    return { pieces: pieces.length, shown: pieces.some((p) => !p.hidden) };
  };
  return {
    categories: categories.map((c) => ({ ...c, ...use(inCategory(c.id)) })),
    tags: tags.map((t) => ({ ...t, ...use(withTag(t.id)) })),
    shortcuts: shortcuts.map((s) => {
      const { categoryId, tagId, maxPrice } = s;
      const { shown } = use(
        categoryId
          ? inCategory(categoryId)
          : tagId
            ? withTag(tagId)
            : (p) => maxPrice === null || p.price < maxPrice,
      );
      return { ...s, shown };
    }),
  };
}

export async function listAdminHeroSlides() {
  await adminOnly();
  return db.heroSlide.findMany({
    orderBy: { position: "asc" },
    include: { product: { select: { slug: true, no: true, title: true } } },
  });
}

export async function getAdminSettings() {
  await adminOnly();
  return db.shopSettings.findUniqueOrThrow({
    where: { id: 1 },
    select: { whatsapp: true, email: true, instagram: true },
  });
}

/** The uploads, sorted by whether the shop uses them. Null if Cloudinary does not answer. */
export async function getAdminUploads() {
  await adminOnly();
  try {
    return await readUploads();
  } catch (err) {
    console.error("Could not list the uploads:", cloudinaryReason(err));
    return null;
  }
}

/** This month's Cloudinary allowance used, in percent. Null if it does not answer. */
export async function getAdminAllowance() {
  await adminOnly();
  try {
    return await readAllowance();
  } catch (err) {
    console.error("Could not read Cloudinary's usage:", cloudinaryReason(err));
    return null;
  }
}

export async function listAdminUsers() {
  const viewer = await adminOnly();
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" } });
  return { users, viewerClerkId: viewer.clerkId };
}
