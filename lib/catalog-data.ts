import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { galleryImage, previewImage, squareImage, videoClip, wideImage } from "@/lib/images";
import {
  categoryCounts,
  filterProducts,
  listsInUse,
  neighboursOf,
  PRICE_CAPS,
  relatedProducts,
  type ProductFilter,
  type ShopLists,
} from "@/lib/catalog";
import { getLikeCounts } from "@/lib/likes";
import type { Box, HeroPiece, Product, Term } from "@/lib/products";

/**
 * The catalogue's read API: every page asks here for products.
 *
 * The whole catalogue is one cached query (`'use cache'`, tagged): it runs at build
 * time and again only after an admin's write expires its tag, so a page view costs
 * no database query. Filtering, sorting and the rest happen in memory on that list,
 * through the pure helpers in lib/catalog.ts.
 *
 * Admin writes call updateTag(PRODUCTS_TAG) for products, categories, tags and
 * shortcuts (a product carries its category's and tags' names, so they expire together),
 * and updateTag(HERO_TAG) for a slide's photo.
 */
export const PRODUCTS_TAG = "products";
export const HERO_TAG = "hero";

const productInclude = {
  category: true,
  tags: { orderBy: { position: "asc" } },
  photos: { orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

function box(row: { boxTop: number; boxBottom: number; boxLeft: number; boxRight: number }): Box {
  return { top: row.boxTop, bottom: row.boxBottom, left: row.boxLeft, right: row.boxRight };
}

function toTerm(row: { id: string; name: string; words: string[] }): Term {
  return { id: row.id, label: row.name, words: row.words };
}

function toProduct(row: ProductRow): Product {
  const clip = videoClip(row.videoFile, row.videoPoster, row.videoId);
  return {
    id: row.slug,
    no: row.no,
    title: row.title,
    cat: toTerm(row.category),
    kind: row.kind,
    price: row.price,
    likes: row.baseLikes,
    tags: row.tags.map(toTerm),
    blurb: row.blurb,
    desc: row.description,
    alt: row.alt,
    image: squareImage(row.img, row.imageId),
    preview: previewImage(row.img, row.imageId, row.bg),
    photos: row.photos.map((ph) => ({ ...galleryImage(ph.file, ph.imageId), alt: ph.alt })),
    video: clip ? { ...clip, alt: row.videoAlt ?? "" } : undefined,
    bg: row.bg,
    accent: row.accent,
    sq: box(row),
    h: row.heightMm,
    base: row.base,
    material: row.material,
    layer: row.layerMm,
    mins: row.printMins,
    used: row.used,
    finish: row.finish,
    lead: row.lead,
    layers: Math.round(row.heightMm / row.layerMm),
  };
}

/**
 * Every product the shop shows, in shelf order. A hidden one is left out here, and so
 * everywhere: the shelf, explore, search, wishlists and its own page all read this.
 */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db.product.findMany({
    where: { hidden: false },
    orderBy: { position: "asc" },
    include: productInclude,
  });
  return rows.map(toProduct);
}

/**
 * The categories, tags and shortcuts the shop shows, in the admin's order. One that no
 * visible piece answers to is left out, so no filter leads to an empty page.
 */
export async function getShopLists(): Promise<ShopLists> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const [categories, tags, shortcuts, products] = await Promise.all([
    db.category.findMany({ orderBy: { position: "asc" } }),
    db.tag.findMany({ orderBy: { position: "asc" } }),
    db.shortcut.findMany({ orderBy: { position: "asc" } }),
    getAllProducts(),
  ]);
  const lists: ShopLists = {
    categories: categories.map(toTerm),
    tags: tags.map(toTerm),
    shortcuts: shortcuts.map((s) => ({
      id: s.id,
      label: s.label,
      filter: {
        cat: s.categoryId ?? undefined,
        tags: s.tagId ? [s.tagId] : undefined,
        max: PRICE_CAPS.find((cap) => cap === s.maxPrice),
        sort: s.mostLiked ? "likes" : undefined,
      },
    })),
  };
  return listsInUse(lists, products);
}

/** The hero's six slides, in rotation order, each with its product. */
export async function getHeroPieces(): Promise<HeroPiece[]> {
  "use cache";
  // A slide shows its product's title, price and colours, so either tag expires it.
  cacheTag(HERO_TAG, PRODUCTS_TAG);
  cacheLife("max");
  const slides = await db.heroSlide.findMany({
    orderBy: { position: "asc" },
    include: { product: { include: productInclude } },
  });
  return slides.map((s) => ({
    ...toProduct(s.product),
    wide: box(s),
    wideImage: wideImage(s.img, s.imageId),
    wideBg: s.bg,
  }));
}

export async function getProducts(filter: ProductFilter = {}): Promise<Product[]> {
  const [products, realLikes] = await Promise.all([
    getAllProducts(),
    filter.sort === "likes" ? realLikesOrNone() : undefined,
  ]);
  return filterProducts(products, filter, realLikes);
}

/** Without the real likes the order is a little off, which beats no page at all. */
async function realLikesOrNone(): Promise<Record<string, number>> {
  try {
    return await getLikeCounts();
  } catch (err) {
    console.error("Like counts could not be read; ranking without them.", err);
    return {};
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getAllProducts()).find((p) => p.id === slug) ?? null;
}

export async function getProductSlugs(): Promise<string[]> {
  return (await getAllProducts()).map((p) => p.id);
}

export async function getRelatedProducts(product: Product, limit = 3): Promise<Product[]> {
  return relatedProducts(await getAllProducts(), product, limit);
}

export async function getNeighbours(product: Product) {
  return neighboursOf(await getAllProducts(), product);
}

export async function getCategoryCounts() {
  return categoryCounts(await getAllProducts());
}
