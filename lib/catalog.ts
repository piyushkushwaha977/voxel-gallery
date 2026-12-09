import {
  CATS,
  PRODUCTS,
  PRODUCTS_BY_ID,
  TAGS,
  sqSrc,
  sqSrcSet,
  type CategoryId,
  type Product,
  type TagId,
} from "./products";

/**
 * The catalogue's read API: every page asks here for products, never at PRODUCTS
 * directly.
 *
 * Today it reads the sample data in lib/products.ts. When Postgres and Prisma land,
 * only the bodies below change (e.g. `prisma.product.findMany(...)`); the pages keep
 * calling the same functions. That is also why they are async already: a database
 * call will be, so the pages await them from day one.
 *
 * A product's URL slug is its `id` (kebab-case, unique), as `Product.slug` will be in
 * the Prisma model.
 */

export type SortKey = "featured" | "likes" | "price-asc" | "price-desc";

export const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "likes", label: "Most liked" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export type ProductFilter = {
  cat?: CategoryId;
  /** A piece has to carry every tag listed, so each tag narrows further. */
  tags?: TagId[];
  sort?: SortKey;
};

export async function getProducts(filter: ProductFilter = {}): Promise<Product[]> {
  const { cat, tags = [], sort = "featured" } = filter;
  const list = PRODUCTS.filter(
    (p) => (!cat || p.cat === cat) && tags.every((t) => p.tags.includes(t)),
  );
  if (sort === "likes") list.sort((a, b) => b.likes - a.likes);
  else if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return PRODUCTS_BY_ID[slug] ?? null;
}

export async function getProductSlugs(): Promise<string[]> {
  return PRODUCTS.map((p) => p.id);
}

/** Other pieces in the same category first, then the rest, never the piece itself. */
export async function getRelatedProducts(product: Product, limit = 3): Promise<Product[]> {
  const others = PRODUCTS.filter((p) => p.id !== product.id);
  const same = others.filter((p) => p.cat === product.cat);
  const rest = others.filter((p) => p.cat !== product.cat);
  return [...same, ...rest].slice(0, limit);
}

/** The pieces either side of this one, wrapping round, for Previous / Next. */
export async function getNeighbours(
  product: Product,
): Promise<{ prev: Product; next: Product; position: number; total: number }> {
  const i = PRODUCTS.findIndex((p) => p.id === product.id);
  const n = PRODUCTS.length;
  return {
    prev: PRODUCTS[(i - 1 + n) % n],
    next: PRODUCTS[(i + 1) % n],
    position: i + 1,
    total: n,
  };
}

/** How many pieces sit in each category, for the filter chips. */
export async function getCategoryCounts(): Promise<Record<"all" | CategoryId, number>> {
  const counts = Object.fromEntries(CATS.map((c) => [c.id, 0])) as Record<
    "all" | CategoryId,
    number
  >;
  for (const p of PRODUCTS) counts[p.cat] += 1;
  counts.all = PRODUCTS.length;
  return counts;
}

export type GalleryImage = {
  src: string;
  srcSet: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * Photos for the detail page's gallery. Each sample piece has one photo for now; the
 * Prisma model will give a product many (a ProductImage table), and the gallery shows
 * its thumbnail strip as soon as there is more than one.
 */
export function getGallery(product: Product): GalleryImage[] {
  return [
    {
      src: sqSrc(product, 896),
      srcSet: sqSrcSet(product),
      alt: product.alt,
      width: 896,
      height: 896,
    },
  ];
}

/* ---------- URL <-> filter ---------- */

const CAT_IDS = new Set<string>(CATS.map((c) => c.id).filter((id) => id !== "all"));
const TAG_IDS = new Set<string>(TAGS.map((t) => t.id));
const SORT_KEYS = new Set<string>(SORTS.map((s) => s.value));

type RawParams = { [key: string]: string | string[] | undefined };

const asList = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

/**
 * Reads /explore?cat=figures&tag=anime&tag=painted&sort=likes into a filter. Anything
 * unknown in the URL is dropped rather than trusted.
 */
export function parseFilter(params: RawParams): {
  cat?: CategoryId;
  tags: TagId[];
  sort: SortKey;
} {
  const cat = asList(params.cat).find((c) => CAT_IDS.has(c)) as CategoryId | undefined;
  const tags = [...new Set(asList(params.tag).filter((t) => TAG_IDS.has(t)))] as TagId[];
  const sort = (asList(params.sort).find((s) => SORT_KEYS.has(s)) ?? "featured") as SortKey;
  return { cat, tags, sort };
}

/** The reverse of parseFilter: builds the /explore URL for a filter. */
export function exploreHref(filter: ProductFilter = {}): string {
  const qs = new URLSearchParams();
  if (filter.cat) qs.set("cat", filter.cat);
  for (const t of filter.tags ?? []) qs.append("tag", t);
  if (filter.sort && filter.sort !== "featured") qs.set("sort", filter.sort);
  const s = qs.toString();
  return s ? `/explore?${s}` : "/explore";
}

export function productHref(product: Pick<Product, "id">): string {
  return `/products/${product.id}`;
}
