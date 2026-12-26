import {
  CATS,
  TAGS,
  sqSrc,
  sqSrcSet,
  type CategoryId,
  type Product,
  type TagId,
} from "./products";
import { searchProducts } from "./search";
import { formatPrice } from "./format";

/**
 * The catalogue's pure helpers: filters, sorting, URLs, the gallery. Everything here
 * works on a list it is given, so client components can import it too.
 *
 * Reading the list itself is server work: lib/catalog-data.ts asks the database (one
 * cached query) and wraps these helpers in the async functions the pages await.
 *
 * A product's URL slug is its `id` (kebab-case, unique): `Product.slug` in the
 * database.
 */

export type SortKey = "featured" | "likes" | "price-asc" | "price-desc";

export const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "likes", label: "Most liked" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

/** Budget ceilings in rupees, shown as "Under ₹1,000" and so on. */
export const PRICE_CAPS = [1000, 2500, 3500] as const;
export type PriceCap = (typeof PRICE_CAPS)[number];

export type ProductFilter = {
  cat?: CategoryId;
  /** A piece has to carry every tag listed, so each tag narrows further. */
  tags?: TagId[];
  sort?: SortKey;
  /** Free text, matched by lib/search.ts. With "featured", results come best match first. */
  q?: string;
  /** Only pieces priced below this. */
  max?: PriceCap;
};

/**
 * Plain-language ways in, for a visitor who does not know the catalogue's words yet.
 * Each is just a filter, so it needs nothing new in the data.
 */
export const INTENTS: { label: string; filter: ProductFilter }[] = [
  { label: "A gift", filter: { tags: ["gift"] } },
  { label: "Under ₹1,000", filter: { max: 1000 } },
  { label: "Anime fans", filter: { tags: ["anime"] } },
  { label: "Lights up", filter: { cat: "lamps" } },
  { label: "For my desk", filter: { cat: "desk" } },
  { label: "Most loved", filter: { sort: "likes" } },
];

/**
 * The pieces a filter lets through, in the order it asks for. "Most liked" ranks by the
 * number the hearts show: the published count plus the real likes, per slug.
 */
export function filterProducts(
  products: Product[],
  filter: ProductFilter = {},
  realLikes: Readonly<Record<string, number>> = {},
): Product[] {
  const { cat, tags = [], sort = "featured", q, max } = filter;
  const list = searchProducts(products, q).filter(
    (p) =>
      (!cat || p.cat === cat) &&
      tags.every((t) => p.tags.includes(t)) &&
      (!max || p.price < max),
  );
  const likes = (p: Product) => p.likes + (realLikes[p.id] ?? 0);
  if (sort === "likes") list.sort((a, b) => likes(b) - likes(a));
  else if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

/** Other pieces in the same category first, then the rest, never the piece itself. */
export function relatedProducts(products: Product[], product: Product, limit = 3): Product[] {
  const others = products.filter((p) => p.id !== product.id);
  const same = others.filter((p) => p.cat === product.cat);
  const rest = others.filter((p) => p.cat !== product.cat);
  return [...same, ...rest].slice(0, limit);
}

/** The pieces either side of this one, wrapping round, for Previous / Next. */
export function neighboursOf(
  products: Product[],
  product: Product,
): { prev: Product; next: Product; position: number; total: number } {
  const i = products.findIndex((p) => p.id === product.id);
  const n = products.length;
  return {
    prev: products[(i - 1 + n) % n],
    next: products[(i + 1) % n],
    position: i + 1,
    total: n,
  };
}

/** How many pieces sit in each category, for the filter chips. */
export function categoryCounts(products: Product[]): Record<"all" | CategoryId, number> {
  const counts = Object.fromEntries(CATS.map((c) => [c.id, 0])) as Record<
    "all" | CategoryId,
    number
  >;
  for (const p of products) counts[p.cat] += 1;
  counts.all = products.length;
  return counts;
}

export type CategoryCover = {
  id: CategoryId;
  label: string;
  count: number;
  /** The first piece in the category, whose photo stands for it. */
  cover: Product;
};

/**
 * One tile per category that has anything in it, pictured by its first piece: a
 * visitor who does not know the words "Miniature" or "Desk piece" can see them.
 * Synchronous, because the search suggestions in the browser use it as well.
 */
export function categoryCovers(products: Product[]): CategoryCover[] {
  return CATS.flatMap((c) => {
    if (c.id === "all") return [];
    const inCat = products.filter((p) => p.cat === c.id);
    return inCat.length
      ? [{ id: c.id as CategoryId, label: c.label, count: inCat.length, cover: inCat[0] }]
      : [];
  });
}

export type GalleryImage = {
  kind: "image";
  src: string;
  srcSet: string;
  /** Small square for the thumbnail strip. */
  thumb: string;
  alt: string;
  width: number;
  height: number;
};

export type GalleryVideo = {
  kind: "video";
  src: string;
  poster: string | null;
  alt: string;
};

export type Gallery = {
  /** The main photo first, then any extra photos. */
  images: GalleryImage[];
  video: GalleryVideo | null;
};

/**
 * Media for the detail page: the main photo, then the extra photos, plus at most one
 * clip. Every URL arrives ready-made (lib/images.ts), local file or Cloudinary alike.
 */
export function getGallery(product: Product): Gallery {
  const main: GalleryImage = {
    kind: "image",
    src: sqSrc(product, 896),
    srcSet: sqSrcSet(product),
    thumb: sqSrc(product, 560),
    alt: product.alt,
    width: 896,
    height: 896,
  };
  const extras = product.photos.map(
    (ph): GalleryImage => ({
      kind: "image",
      src: ph.w896,
      srcSet: `${ph.w560} 560w, ${ph.w896} 896w`,
      thumb: ph.w560,
      alt: ph.alt,
      width: 896,
      height: 896,
    }),
  );
  const video: GalleryVideo | null = product.video
    ? {
        kind: "video",
        src: product.video.src,
        poster: product.video.poster,
        alt: product.video.alt,
      }
    : null;
  return { images: [main, ...extras], video };
}

/* ---------- URL <-> filter ---------- */

const CAT_IDS = new Set<string>(CATS.map((c) => c.id).filter((id) => id !== "all"));
const TAG_IDS = new Set<string>(TAGS.map((t) => t.id));
const SORT_KEYS = new Set<string>(SORTS.map((s) => s.value));
const CAP_KEYS = new Set<string>(PRICE_CAPS.map(String));

/** Longest search kept from a URL. */
const MAX_Q = 60;

type RawParams = { [key: string]: string | string[] | undefined };

const asList = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

/**
 * Reads /explore?cat=figures&tag=anime&tag=painted&sort=likes into a filter. Anything
 * unknown in the URL is dropped rather than trusted.
 */
/** A filter as read from the URL: tags and sort always present. */
export type ExploreFilter = {
  cat?: CategoryId;
  tags: TagId[];
  sort: SortKey;
  q?: string;
  max?: PriceCap;
};

/** How many of the filters (not the search, not the order) are in force. */
export function activeCount(f: ExploreFilter): number {
  return (f.cat ? 1 : 0) + f.tags.length + (f.max ? 1 : 0);
}

export const budgetLabel = (cap: PriceCap) => `Under ${formatPrice(cap)}`;

export function parseFilter(params: RawParams): ExploreFilter {
  const cat = asList(params.cat).find((c) => CAT_IDS.has(c)) as CategoryId | undefined;
  const tags = [...new Set(asList(params.tag).filter((t) => TAG_IDS.has(t)))] as TagId[];
  const sort = (asList(params.sort).find((s) => SORT_KEYS.has(s)) ?? "featured") as SortKey;
  const q = asList(params.q)[0]?.replace(/\s+/g, " ").trim().slice(0, MAX_Q) || undefined;
  const maxRaw = asList(params.max).find((m) => CAP_KEYS.has(m));
  const max = maxRaw ? (Number(maxRaw) as PriceCap) : undefined;
  return { cat, tags, sort, q, max };
}

/** The reverse of parseFilter: builds the /explore URL for a filter. */
export function exploreHref(filter: ProductFilter = {}): string {
  const qs = new URLSearchParams();
  if (filter.q) qs.set("q", filter.q);
  if (filter.cat) qs.set("cat", filter.cat);
  for (const t of filter.tags ?? []) qs.append("tag", t);
  if (filter.max) qs.set("max", String(filter.max));
  if (filter.sort && filter.sort !== "featured") qs.set("sort", filter.sort);
  const s = qs.toString();
  return s ? `/explore?${s}` : "/explore";
}

export function productHref(product: Pick<Product, "id">): string {
  return `/products/${product.id}`;
}
