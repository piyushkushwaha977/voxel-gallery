import { z } from "zod";

/**
 * Every input that crosses into the server is parsed here before it is used: Server
 * Action arguments, form data and route-handler bodies. A Server Action is a public
 * POST endpoint, so its TypeScript types promise nothing about what actually arrives.
 */

/** What <CldUploadWidget> posts to /api/sign-cloudinary-params. */
export const SignUploadSchema = z.object({
  paramsToSign: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});

/** A product's URL slug: lowercase words joined by single hyphens. */
export const SlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

/* ---------- likes (the wishlist) ---------- */

/** One like: the piece, and whether it should end up liked. */
export const SetLikeSchema = z.object({ slug: SlugSchema, liked: z.boolean() });

/** The likes a visitor made in this browser before signing in. */
export const MergeLikesSchema = z.array(SlugSchema).max(200);
