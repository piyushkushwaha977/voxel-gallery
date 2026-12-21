import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "@/lib/env";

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
