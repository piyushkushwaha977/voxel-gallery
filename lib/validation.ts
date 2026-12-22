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
