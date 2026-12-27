import { z } from "zod";
import { PRICE_CAPS } from "@/lib/catalog";
import { ROLES } from "@/lib/roles";
import { normalize } from "@/lib/search";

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

/**
 * The Cloudinary folder this copy of the shop keeps its uploads in. Every copy with its
 * own database needs its own: /admin/storage deletes what the database does not use, so
 * two sharing a folder would delete each other's photos. That is why it has no default.
 */
const uploadRoot = process.env.NEXT_PUBLIC_UPLOAD_ROOT;
if (!uploadRoot || !/^[\w-]{1,40}$/.test(uploadRoot)) {
  throw new Error(
    "NEXT_PUBLIC_UPLOAD_ROOT is not set, or is not one plain folder name: see .env.example.",
  );
}
export const UPLOAD_ROOT: string = uploadRoot;

/** Where the admin's uploads go; the signing route refuses any other folder. */
export const UPLOAD_FOLDERS = {
  products: `${UPLOAD_ROOT}/products`,
  hero: `${UPLOAD_ROOT}/hero`,
  gallery: `${UPLOAD_ROOT}/gallery`,
  videos: `${UPLOAD_ROOT}/videos`,
} as const;

/** Extra photos on one product page, after the main one. */
export const MAX_GALLERY_PHOTOS = 8;

/** The shortest description an extra photo or a clip may have. */
export const MIN_MEDIA_ALT = 5;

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

/** A hidden input that carries JSON. Anything unreadable fails the schema, never the server. */
const jsonField = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => {
    if (typeof v !== "string") return undefined;
    try {
      return JSON.parse(v);
    } catch {
      return undefined;
    }
  }, schema);

/** A file that ships with the site, by basename: only ever kept, never newly added. */
const localFile = z.string().regex(/^[\w-]{1,80}$/);

/** The first problem with a description, worded for the item it belongs to. */
const altProblem = (alt: string) =>
  alt.length < MIN_MEDIA_ALT
    ? `add a description of at least ${MIN_MEDIA_ALT} characters`
    : alt.length > 200
      ? "keep the description under 200 characters"
      : null;

/**
 * The extra photos, in order. Each names what it points at (an upload, or a file the
 * piece came with) rather than a row id: a save rewrites the rows, so ids from before
 * it would be stale on the next one. A missing list is an error, not an empty list,
 * or a malformed request would delete every photo.
 */
const galleryField = jsonField(
  z
    .array(
      z.union([
        z.strictObject({ imageId: publicIdIn(UPLOAD_FOLDERS.gallery), alt: z.string().trim() }),
        z.strictObject({ file: localFile, alt: z.string().trim() }),
      ], { error: "One of the photos can't be used. Remove it and upload it again" }),
      { error: "The photos did not arrive. Reload the page and try again" },
    )
    .max(MAX_GALLERY_PHOTOS, `At most ${MAX_GALLERY_PHOTOS} extra photos`)
    .superRefine((photos, ctx) => {
      photos.forEach((ph, i) => {
        const problem = altProblem(ph.alt);
        if (problem) ctx.addIssue({ code: "custom", message: `Photo ${i + 1}: ${problem}` });
      });
      const seen = new Set(photos.map((ph) => ("imageId" in ph ? `id:${ph.imageId}` : `file:${ph.file}`)));
      if (seen.size !== photos.length) ctx.addIssue({ code: "custom", message: "The same photo is in the list twice" });
    }),
);

/** The clip: an upload, a file the piece came with, or null for none. */
const videoField = jsonField(
  z
    .union(
      [
        z.strictObject({ videoId: publicIdIn(UPLOAD_FOLDERS.videos), alt: z.string().trim() }),
        z.strictObject({ file: localFile, alt: z.string().trim() }),
        z.null(),
      ],
      { error: "The video did not arrive. Reload the page and try again" },
    )
    .superRefine((video, ctx) => {
      const problem = video && altProblem(video.alt);
      if (problem) ctx.addIssue({ code: "custom", message: `Video: ${problem}` });
    }),
);

/** Every Product column the admin edits, as the product form names its inputs. */
const productFields = {
  slug: SlugSchema,
  title: text(2, 80),
  // ids: that they exist is for the action to check, since only the database knows
  category: z.string({ error: "Pick a category" }).pipe(SlugSchema),
  kind: text(2, 40),
  price: z.coerce.number({ error: "Whole rupees" }).int("Whole rupees").min(1, "At least ₹1").max(1_000_000),
  tags: z.array(SlugSchema).max(50).transform((ids) => [...new Set(ids)]),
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
  photos: galleryField,
  video: videoField,
  // said out loud either way: a missing checkbox would read as an instruction
  hidden: z.enum(["true", "false"]).transform((v) => v === "true"),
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

/** One step along the shelf. */
export const MoveProductSchema = z.object({ slug: SlugSchema, direction: z.enum(["up", "down"]) });

/** A hero slide's photo, box and backdrop: the only things about a slide that change. */
export const HeroPhotoSchema = z
  .object({
    position: z.coerce.number().int().min(1).max(6),
    imageId: keepIfEmpty(publicIdIn(UPLOAD_FOLDERS.hero)),
    bg: hexColour,
    ...boxFields,
  })
  .superRefine(boxInOrder);

/* ---------- categories, tags and shortcuts ---------- */

/** Search words on one category or tag. */
export const MAX_SEARCH_WORDS = 20;

/** A name as it is stored: no stray spaces. */
const nameField = (max: number) => text(2, max).transform((v) => v.replace(/\s+/g, " "));

/**
 * Search words, typed with commas or spaces between them. Search compares plain
 * lowercase words, so they are stored that way: "Night-light, GLOW" is night, light
 * and glow.
 */
const searchWords = z
  .string()
  .max(600, "Too long")
  .superRefine((v, ctx) => {
    const lost = v.split(/[\s,]+/).find((w) => w && !normalize(w));
    if (lost) {
      ctx.addIssue({ code: "custom", message: `Search can't read “${lost}”: use English letters and numbers` });
    }
  })
  .transform((v) => [...new Set(normalize(v).split(" ").filter(Boolean))])
  .pipe(
    z
      .array(z.string().min(2, "Each word needs at least 2 letters").max(30, "Each word can have at most 30 letters"))
      .max(MAX_SEARCH_WORDS, `At most ${MAX_SEARCH_WORDS} words`),
  );

/** A category or a tag. No id makes a new one; the id itself never changes. */
export const SaveTermSchema = z.object({
  list: z.enum(["category", "tag"]),
  id: keepIfEmpty(SlugSchema),
  name: nameField(40),
  words: searchWords,
});

const shortcutId = z.string().trim().min(1).max(40);

/**
 * What a shortcut opens, as the form's one select sends it: "cat:lamps", "max:1000". With
 * nothing picked the browser sends no value at all.
 */
const opens = z.string({ error: "Pick what it opens" }).transform((v, ctx) => {
  const [kind, value = ""] = v.split(":", 2);
  const none = { categoryId: null, tagId: null, maxPrice: null, mostLiked: false };
  if (kind === "cat" && SlugSchema.safeParse(value).success) return { ...none, categoryId: value };
  if (kind === "tag" && SlugSchema.safeParse(value).success) return { ...none, tagId: value };
  const cap = PRICE_CAPS.find((c) => String(c) === value);
  if (kind === "max" && cap) return { ...none, maxPrice: cap };
  if (kind === "liked") return { ...none, mostLiked: true };
  ctx.addIssue({ code: "custom", message: "Pick what it opens" });
  return z.NEVER;
});

export const SaveShortcutSchema = z.object({
  id: keepIfEmpty(shortcutId),
  label: nameField(30),
  opens,
});

/** Deleting a category that has pieces names the one they move to. */
export const DeleteCategorySchema = z.object({ id: SlugSchema, moveTo: keepIfEmpty(SlugSchema) });
export const DeleteTagSchema = z.object({ id: SlugSchema });
export const DeleteShortcutSchema = z.object({ id: shortcutId });

/** One place up or down in one of the three lists. */
export const MoveInListSchema = z.object({
  list: z.enum(["category", "tag", "shortcut"]),
  id: z.string().trim().min(1).max(80),
  direction: z.enum(["up", "down"]),
});

/** The most files one press of the button on /admin/storage deletes. */
export const MAX_DELETE_UPLOADS = 100;

/** The unused uploads the admin was shown. What may go is worked out again on the server. */
export const DeleteUploadsSchema = z.object({
  ids: jsonField(z.array(z.string().min(1).max(300)).min(1).max(MAX_DELETE_UPLOADS)),
});

export const SetRoleSchema = z.object({
  clerkId: z.string().regex(/^user_[A-Za-z0-9]+$/, "Not a Clerk user id"),
  role: z.enum(ROLES),
});

/** A link to an Instagram profile. The app's Share button adds a "?igsh=..." to it. */
const INSTAGRAM_PROFILE =
  /^(?:https?:\/\/)?(?:(?:www|m)\.)?(?:instagram\.com|ig\.me\/m)\/([^/?#]+)\/?(?:[?#].*)?$/;

/** Instagram's own rule for a name, and not the site's address typed with nothing after it. */
const INSTAGRAM_NAME = /^(?!\.)(?!.*\.\.)(?!(?:www\.)?instagram\.com$)[a-z0-9._]{1,30}(?<!\.)$/;

/**
 * The shop's settings. The number is typed however people write one ("+91 98765
 * 43210") and stored the way wa.me wants it: country code first, digits only. Eleven
 * digits is the least a country code plus a ten-digit number can be. The Instagram name
 * is typed bare, with its @, or as the profile's link, and stored bare.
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
  email: text(1, 254)
    .toLowerCase()
    .pipe(z.email("Not a full email address, e.g. name@gmail.com")),
  instagram: text(1, 300)
    .toLowerCase()
    .transform((v) => (INSTAGRAM_PROFILE.exec(v)?.[1] ?? v).replace(/^@/, ""))
    .pipe(
      z
        .string()
        .regex(/^[^/]*$/, "Not a link to a profile. Open yours on Instagram and copy its link")
        .regex(INSTAGRAM_NAME, "Only letters, numbers, dots and underscores, e.g. voxelco.3d"),
    ),
});
