import { getCldImageUrl } from "next-cloudinary";
import type { HeroPiece, SquareImage } from "@/lib/products";

/**
 * Every photo is either a local file (the six pieces the shop opened with, under
 * public/img) or a Cloudinary upload (anything the admin has replaced or added). These
 * turn the database's reference into the exact URLs the page renders.
 *
 * Cloudinary crops with `c_fill,g_auto` to the size asked for, so an upload of any
 * shape comes out square (or 4:3 for the hero). The admin's box editor builds its
 * preview with these same functions, so the box is measured on the very crop the
 * site shows.
 */
function cloudinary(publicId: string, width: number, height: number): string {
  return getCldImageUrl({ src: publicId, width, height, crop: "fill", gravity: "auto" });
}

/** A main photo, square: cards, thumbnails, the sheet, the product page. */
export function squareImage(img: string | null, imageId: string | null): SquareImage {
  if (imageId) return { w560: cloudinary(imageId, 560, 560), w896: cloudinary(imageId, 896, 896) };
  return { w560: `/img/${img}-560.webp`, w896: `/img/${img}-896.webp` };
}

/** An extra product-page photo, square. */
export function galleryImage(file: string | null, imageId: string | null): SquareImage {
  if (imageId) return { w560: cloudinary(imageId, 560, 560), w896: cloudinary(imageId, 896, 896) };
  return { w560: `/img/gallery/${file}-560.webp`, w896: `/img/gallery/${file}-896.webp` };
}

/** A hero slide's photo, 4:3: the slicer from the `wide` breakpoint up. */
export function wideImage(img: string | null, imageId: string | null): HeroPiece["wideImage"] {
  if (imageId) return { w800: cloudinary(imageId, 800, 600), w1200: cloudinary(imageId, 1200, 900) };
  return { w800: `/img/${img}-wide-800.webp`, w1200: `/img/${img}-wide-1200.webp` };
}
