import { getCldImageUrl } from "next-cloudinary";
import type { HeroPiece, ProductVideo, SquareImage } from "@/lib/products";

/**
 * Every photo is either a Cloudinary upload (every product's) or a local file under
 * public/img (the hero's six wide photos, until an admin replaces them). These turn the
 * database's reference into the exact URLs the page renders. The square and gallery
 * helpers can still name a local file, but no row does and no such file is left.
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

/**
 * The picture a shared link shows (WhatsApp, Instagram): the main photo, centred on its
 * own backdrop at 1200 x 630. A JPEG on purpose: link previews are the one place where
 * WebP is not safe to assume.
 */
export function previewImage(img: string | null, imageId: string | null, bg: string): string {
  if (!imageId) return `/img/${img}-og.jpg`;
  const base = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;
  const pad = `c_pad,w_1200,h_630,b_rgb:${bg.slice(1).toLowerCase()}`;
  return `${base}/c_fill,g_auto,w_630,h_630/${pad}/f_jpg,q_auto/${imageId}`;
}

/**
 * The one version of an uploaded clip the shop plays: at most 1280px wide, H.264 (every
 * browser plays it), quality picked by Cloudinary. lib/cloudinary.ts has it made when
 * an admin saves, and Cloudinary matches a ready-made version by this exact string, so
 * both sides use the constant.
 */
export const CLIP_TRANSFORMATION = "c_limit,w_1280/q_auto,vc_h264";

/** Its first frame, as a picture. `f_jpg` is needed: with only the .jpg extension
    Cloudinary answers with the video, status 200, and the <img> shows as broken. */
const CLIP_STILL = "so_0,f_jpg,c_limit,w_1280,q_auto";

/** A clip's file and its still: a pair in public/video, or a Cloudinary upload. */
export function videoClip(
  file: string | null,
  poster: string | null,
  videoId: string | null,
): Pick<ProductVideo, "src" | "poster"> | null {
  if (videoId) {
    const base = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/video/upload`;
    return {
      src: `${base}/${CLIP_TRANSFORMATION}/${videoId}.mp4`,
      poster: `${base}/${CLIP_STILL}/${videoId}.jpg`,
    };
  }
  if (file) return { src: `/video/${file}.mp4`, poster: poster ? `/video/${poster}.webp` : null };
  return null;
}

/** A hero slide's photo, 4:3: the slicer from the `wide` breakpoint up. */
export function wideImage(img: string | null, imageId: string | null): HeroPiece["wideImage"] {
  if (imageId) return { w800: cloudinary(imageId, 800, 600), w1200: cloudinary(imageId, 1200, 900) };
  return { w800: `/img/${img}-wide-800.webp`, w1200: `/img/${img}-wide-1200.webp` };
}
