import { z } from "zod";
import type { CategoryId, TagId } from "@/lib/products";
import { ROLES } from "@/lib/roles";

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

/* ---------- admin ---------- */

/** Where the admin's uploads go; the signing route refuses any other folder. */
export const UPLOAD_FOLDERS = { products: "voxel/products", hero: "voxel/hero" } as const;

const CATEGORY_IDS = [
  "figures",
  "minis",
  "frames",
  "lamps",
  "keychains",
  "desk",
] as const satisfies readonly CategoryId[];

const TAG_IDS = [
  "anime",
  "fantasy",
  "original",
  "painted",
  "functional",
  "gift",
] as const satisfies readonly TagId[];

const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, min === 1 ? "Required" : `At least ${min} characters`)
    .max(max, `At most ${max} characters`);

const hexColour = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "A hex colour like #0a0c10")
  .transform((v) => v.toLowerCase());

const percent = z.coerce
  .number({ error: "A number from 0 to 100" })
  .min(0, "From 0 to 100")
  .max(100, "From 0 to 100");

/** A Cloudinary public id inside one of our folders, as the upload widget returns it. */
const publicIdIn = (folder: string) =>
  z
    .string()
    .trim()
    .min(1, "Upload a photo")
    .max(200)
    .refine((v) => v.startsWith(`${folder}/`) && /^[\w\-/.]+$/.test(v), "Upload the photo again");

/** An untouched hidden input sends "": that means keep the photo there is. */
const keepIfEmpty = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : v), schema.optional());

const boxFields = {
  boxTop: percent,
  boxBottom: percent,
  boxLeft: percent,
  boxRight: percent,
};

type BoxFields = { boxTop: number; boxBottom: number; boxLeft: number; boxRight: number };

function boxInOrder(b: BoxFields, ctx: z.RefinementCtx) {
  if (b.boxTop >= b.boxBottom) {
    ctx.addIssue({ code: "custom", path: ["boxBottom"], message: "The bottom edge has to sit below the top" });
  }
  if (b.boxLeft >= b.boxRight) {
    ctx.addIssue({ code: "custom", path: ["boxRight"], message: "The right edge has to sit right of the left" });
  }
}

/** Every Product column the admin edits, as the product form names its inputs. */
const productFields = {
  slug: SlugSchema,
  title: text(2, 80),
  category: z.enum(CATEGORY_IDS, { error: "Pick a category" }),
  kind: text(2, 40),
  price: z.coerce.number({ error: "Whole rupees" }).int("Whole rupees").min(1, "At least ₹1").max(1_000_000),
  tags: z.array(z.enum(TAG_IDS)).max(TAG_IDS.length),
  blurb: text(10, 160),
  description: text(20, 1500),
  alt: text(10, 200),
  bg: hexColour,
  accent: hexColour,
  ...boxFields,
  heightMm: z.coerce.number({ error: "Millimetres" }).int("Whole millimetres").min(1).max(2000),
  base: text(1, 60),
  material: text(1, 60),
  layerMm: z.coerce.number({ error: "Millimetres" }).min(0.01, "At least 0.01 mm").max(1, "At most 1 mm"),
  printMins: z.coerce.number({ error: "Minutes" }).int("Whole minutes").min(1).max(100_000),
  used: text(1, 60),
  finish: text(1, 80),
  lead: text(1, 40),
};

/** A new piece: its photo is required. */
export const CreateProductSchema = z
  .object({ ...productFields, imageId: publicIdIn(UPLOAD_FOLDERS.products) })
  .superRefine(boxInOrder);

/** An edit: the slug names the piece (it never changes); no imageId keeps the photo. */
export const UpdateProductSchema = z
  .object({ ...productFields, imageId: keepIfEmpty(publicIdIn(UPLOAD_FOLDERS.products)) })
  .superRefine(boxInOrder);

export const DeleteProductSchema = z.object({ slug: SlugSchema });

/** A hero slide's photo, box and backdrop: the only things about a slide that change. */
export const HeroPhotoSchema = z
  .object({
    position: z.coerce.number().int().min(1).max(6),
    imageId: keepIfEmpty(publicIdIn(UPLOAD_FOLDERS.hero)),
    bg: hexColour,
    ...boxFields,
  })
  .superRefine(boxInOrder);

export const SetRoleSchema = z.object({
  clerkId: z.string().regex(/^user_[A-Za-z0-9]+$/, "Not a Clerk user id"),
  role: z.enum(ROLES),
});

/**
 * The shop's settings. The number is typed however people write one ("+91 98765
 * 43210") and stored the way wa.me wants it: country code first, digits only. Eleven
 * digits is the least a country code plus a ten-digit number can be.
 */
export const SettingsSchema = z.object({
  whatsapp: z
    .string()
    .transform((v) => v.replace(/[\s+().-]/g, ""))
    .pipe(
      z
        .string()
        .min(1, "Required")
        .regex(/^\d*$/, "Only digits, spaces and a leading +")
        .regex(/^[1-9]\d{10,14}$/, "Include the country code, e.g. +91 98765 43210"),
    ),
});
