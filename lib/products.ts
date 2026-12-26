/**
 * The shape of a product as the pages use it, and the fixed lists around it.
 *
 * The products themselves live in the database: server code reads them through
 * lib/catalog-data.ts, client components through useCatalog() (the root layout hands
 * the list down) or as props. The six pieces the shop opened with are in
 * prisma/seed-data.ts.
 */

/** Where the subject sits inside a photo, in % of the frame (top, bottom, left, right). */
export type Box = { top: number; bottom: number; left: number; right: number };

/** A square photo's two sizes, as ready-made URLs (lib/images.ts builds them). */
export type SquareImage = { w560: string; w896: string };

/** An extra photo for the product page, after the main one. */
export type ProductPhoto = SquareImage & { alt: string };

/** The product page's clip, as ready-made URLs (lib/images.ts builds them). */
export type ProductVideo = {
  src: string;
  /** Describes the clip, for the player's accessible name. */
  alt: string;
  /** The still shown before it plays; without one the clip's first frame shows. */
  poster: string | null;
};

/** The same strings as the database's Category enum. */
export type CategoryId =
  | "figures"
  | "minis"
  | "frames"
  | "lamps"
  | "keychains"
  | "desk";

/** The same strings as the database's Tag enum. */
export type TagId =
  | "anime"
  | "fantasy"
  | "original"
  | "painted"
  | "functional"
  | "gift";

export type Product = {
  /** The URL slug: /products/<id>. */
  id: string;
  /** Catalogue number shown as "No. 004". */
  no: string;
  title: string;
  cat: CategoryId;
  /** Human-readable kind, e.g. "Action figure". */
  kind: string;
  price: number;
  /** The starting count, 0 for every piece; real likes are added on top. */
  likes: number;
  tags: TagId[];
  /** Short line on the shelf card. */
  blurb: string;
  /** Long description in the product sheet. */
  desc: string;
  alt: string;
  /** The main photo, square. */
  image: SquareImage;
  /** The 1200 x 630 JPEG a shared link shows. */
  preview: string;
  /** Extra photos for the product page, after the main one. */
  photos: ProductPhoto[];
  /** At most one clip for the product page. */
  video?: ProductVideo;
  /** Vitrine backdrop, sampled from the photo so the frame edge disappears. */
  bg: string;
  /**
   * The piece's own colour, sampled from the photo's most saturated hue. It tints
   * light and rules only (the glow behind the piece, the cut line, progress), never
   * text, so it needs no contrast tuning.
   */
  accent: string;
  /** Where the piece sits in the square photo: the height ruler's box. */
  sq: Box;
  /** Height in mm. */
  h: number;
  base: string;
  material: string;
  /** Layer height in mm. */
  layer: number;
  /** Print time in minutes. */
  mins: number;
  used: string;
  finish: string;
  lead: string;
  /** Derived: how many layers tall the print is. */
  layers: number;
};

/**
 * A product on one of the hero's six slides, with what only the hero uses: the 4:3
 * photo the slicer shows from the `wide` breakpoint up, where the piece sits in it,
 * and the backdrop sampled from that photo. Below `wide` the slicer shows the
 * product's own square photo, box and backdrop.
 */
export type HeroPiece = Product & {
  wide: Box;
  wideImage: { w800: string; w1200: string };
  wideBg: string;
};

export const CATS: { id: "all" | CategoryId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "figures", label: "Action figures" },
  { id: "minis", label: "Miniatures" },
  { id: "frames", label: "Frames" },
  { id: "lamps", label: "Lamps" },
  { id: "keychains", label: "Keychains" },
  { id: "desk", label: "Desk pieces" },
];

export const TAGS: { id: TagId; label: string }[] = [
  { id: "anime", label: "Anime" },
  { id: "fantasy", label: "Fantasy" },
  { id: "original", label: "Original designs" },
  { id: "painted", label: "Hand-painted" },
  { id: "functional", label: "Functional" },
  { id: "gift", label: "Gift-ready" },
];

export function tagLabel(id: TagId): string {
  return TAGS.find((t) => t.id === id)?.label ?? id;
}

/* ---------- image sources ---------- */

/** Square crop, used on cards, thumbnails and the sheet. */
export function sqSrc(p: Pick<Product, "image">, w: 560 | 896): string {
  return w === 560 ? p.image.w560 : p.image.w896;
}

export function sqSrcSet(p: Pick<Product, "image">): string {
  return `${p.image.w560} 560w, ${p.image.w896} 896w`;
}

/** 4:3 crop, used by the slicer from 1100px up. */
export function wideSrcSet(p: Pick<HeroPiece, "wideImage">): string {
  return `${p.wideImage.w800} 800w, ${p.wideImage.w1200} 1200w`;
}
