/**
 * Seeds the six opening pieces and their six hero slides: `npm run db:seed`.
 *
 * Two steps, both safe to run again:
 *
 *   1. Create what is missing. A piece or slide that already exists is left exactly as
 *      it is, so a second run never undoes an admin's edits. The hero gets its six
 *      slides here and nowhere else; the database refuses a seventh (see the
 *      products_and_hero_slides migration).
 *   2. Move each piece's main photo from public/img to Cloudinary, where the admin's
 *      uploads live. A piece that already has an upload is skipped, so a photo an admin
 *      chose is never replaced. The hero's wide photos stay in public/img.
 *
 * Runs under tsx, outside Next.js, so it builds its own Prisma client and Cloudinary
 * setup rather than importing lib/db.ts and lib/cloudinary.ts (both server-only), and
 * loads the same env files as prisma.config.ts.
 */
import { config } from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../lib/generated/prisma/client";
import { UPLOAD_FOLDERS } from "../lib/validation";
import { SEED_PRODUCTS } from "./seed-data";

config({ path: [".env.local", ".env"], quiet: true });

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: add it to .env.local (see .env.example).`);
  return value;
}

const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: env("DATABASE_URL") }),
});
cloudinary.config({
  cloud_name: env("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"),
  api_key: env("NEXT_PUBLIC_CLOUDINARY_API_KEY"),
  api_secret: env("CLOUDINARY_API_SECRET"),
  secure: true,
});

async function createMissing() {
  for (const [i, p] of SEED_PRODUCTS.entries()) {
    const position = i + 1;
    const product = await db.product.upsert({
      where: { slug: p.id },
      update: {},
      create: {
        slug: p.id,
        no: p.no,
        title: p.title,
        category: p.cat,
        kind: p.kind,
        price: p.price,
        tags: p.tags,
        blurb: p.blurb,
        description: p.desc,
        alt: p.alt,
        img: p.img,
        bg: p.bg,
        accent: p.accent,
        boxTop: p.sq.top,
        boxBottom: p.sq.bottom,
        boxLeft: p.sq.left,
        boxRight: p.sq.right,
        heightMm: p.h,
        base: p.base,
        material: p.material,
        layerMm: p.layer,
        printMins: p.mins,
        used: p.used,
        finish: p.finish,
        lead: p.lead,
        position,
      },
      select: { id: true },
    });

    await db.heroSlide.upsert({
      where: { position },
      update: {},
      create: {
        position,
        productId: product.id,
        img: p.img,
        bg: p.bg,
        boxTop: p.wide.top,
        boxBottom: p.wide.bottom,
        boxLeft: p.wide.left,
        boxRight: p.wide.right,
      },
    });
  }
}

/** Uploads one piece's main photo and points the piece at it. False if it had one already. */
async function moveMainPhoto(slug: string): Promise<boolean> {
  const { id, img } = await db.product.findUniqueOrThrow({
    where: { slug },
    select: { id: true, img: true },
  });
  if (!img) return false;

  const { public_id: imageId } = await cloudinary.uploader.upload(`public/img/${img}-896.webp`, {
    folder: UPLOAD_FOLDERS.products,
  });
  try {
    // `img` again in the filter: if an admin replaced the photo meanwhile, theirs stays.
    await db.product.update({ where: { id, img }, data: { img: null, imageId } });
  } catch (err) {
    // Nothing points at the upload, so it goes. If that fails too, name it.
    await cloudinary.uploader
      .destroy(imageId)
      .catch(() => console.error(`Left behind in Cloudinary: ${imageId}`));
    throw err;
  }
  console.log(`${slug}: main photo is now ${imageId}`);
  return true;
}

async function main() {
  await createMissing();

  let moved = 0;
  for (const p of SEED_PRODUCTS) if (await moveMainPhoto(p.id)) moved++;

  const [products, slides] = await Promise.all([db.product.count(), db.heroSlide.count()]);
  console.log(`Seeded: ${products} products, ${slides} hero slides, ${moved} photos moved to Cloudinary.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
