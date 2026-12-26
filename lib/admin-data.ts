import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * What the admin pages read. Uncached on purpose: the admin should see the database
 * as it is, not the shop's cached catalogue. Each read asks for an admin first; the
 * proxy has already turned everyone else away, so this is the second check, and it
 * reads the session token only.
 */
async function adminOnly() {
  try {
    return await requireAdmin();
  } catch {
    notFound();
  }
}

export async function getAdminOverview() {
  await adminOnly();
  const [products, slides, users, admins, likes] = await Promise.all([
    db.product.count(),
    db.heroSlide.count(),
    db.user.count(),
    db.user.count({ where: { role: "admin" } }),
    db.like.count(),
  ]);
  return { products, slides, users, admins, likes };
}

export async function listAdminProducts() {
  await adminOnly();
  return db.product.findMany({
    orderBy: { position: "asc" },
    select: {
      slug: true,
      no: true,
      title: true,
      category: true,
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
      heroSlide: { select: { position: true } },
      photos: { orderBy: { position: "asc" }, select: { file: true, imageId: true, alt: true } },
    },
  });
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
  return db.shopSettings.findUniqueOrThrow({ where: { id: 1 }, select: { whatsapp: true } });
}

export async function listAdminUsers() {
  const viewer = await adminOnly();
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" } });
  return { users, viewerClerkId: viewer.clerkId };
}
