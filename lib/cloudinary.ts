import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "@/lib/env";
import { CLIP_TRANSFORMATION } from "@/lib/images";

let configured = false;

/**
 * The Cloudinary Node SDK (v2), configured on first use: server-side work only
 * (signing uploads, server uploads, deletes). Rendering and delivery URLs go through
 * `next-cloudinary`, which reads NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME itself.
 *
 * Lazy rather than at import, so `next build` (which imports every route module)
 * does not need the keys present.
 */
export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: requireEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"),
      api_key: requireEnv("NEXT_PUBLIC_CLOUDINARY_API_KEY"),
      api_secret: requireEnv("CLOUDINARY_API_SECRET"),
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

/**
 * Deletes one upload by public id and purges its CDN copies. An asset that is
 * already gone counts as done. Only ever called for an upload the admin replaced or
 * deleted: the seeded pieces' local files under public are never touched. Cloudinary
 * keeps images and videos apart, so the kind has to be said.
 */
export async function deleteUpload(publicId: string, kind: "image" | "video"): Promise<void> {
  const res = (await getCloudinary().uploader.destroy(publicId, {
    resource_type: kind,
    invalidate: true,
  })) as { result?: string };
  if (res.result !== "ok" && res.result !== "not found") {
    throw new Error(`Cloudinary did not delete ${publicId}: ${res.result ?? "no result"}`);
  }
}

/**
 * Has Cloudinary make the version of a clip the shop plays (CLIP_TRANSFORMATION) now,
 * in the background, so the first visitor does not wait for the conversion.
 */
export async function prepareClip(publicId: string): Promise<void> {
  await getCloudinary().uploader.explicit(publicId, {
    type: "upload",
    resource_type: "video",
    eager: [{ raw_transformation: CLIP_TRANSFORMATION, format: "mp4" }],
    eager_async: true,
  });
}
