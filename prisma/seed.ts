/**
 * Seeds the six opening pieces and their six hero slides: `npm run db:seed`.
 *
 * Create-only: a piece or slide that already exists is left exactly as it is, so a
 * second run uploads nothing and never undoes an admin's edits. The hero gets its six
 * slides here and nowhere else; the database refuses a seventh (see the
 * products_and_hero_slides migration).
 *
 * A piece's main photo goes from prisma/photos to Cloudinary, where the admin's uploads
 * live. The hero's wide photos are served from public/img.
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
import { SEED_PRODUCTS, type SeedProduct } from "./seed-data";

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

/**
 * Creates one piece with its photo already uploaded, and returns its row id. The
 * categories and tags come with the migrations, but an admin may have deleted one since:
 * better to stop and name it than to bring it back, and before anything is uploaded.
 */
async function createProduct(p: SeedProduct, position: number): Promise<string> {
  const [category, tags] = await Promise.all([
    db.category.count({ where: { id: p.cat } }),
    db.tag.findMany({ where: { id: { in: p.tags } }, select: { id: true } }),
  ]);
  const gone = p.tags.filter((id) => !tags.some((t) => t.id === id));
  if (!category || gone.length) {
    const what = category ? `the tag ${gone.join(", ")}` : `the category ${p.cat}`;
    throw new Error(`${p.id} needs ${what}, which was deleted. Change it in prisma/seed-data.ts.`);
  }
  const { public_id: imageId } = await cloudinary.uploader.upload(`prisma/photos/${p.img}.webp`, {
    folder: UPLOAD_FOLDERS.products,
  });
  try {
    const { id } = await db.product.create({
      data: {
        slug: p.id,
        no: p.no,
        title: p.title,
        categoryId: p.cat,
        kind: p.kind,
        price: p.price,
        tags: { connect: p.tags.map((id) => ({ id })) },
        blurb: p.blurb,
        description: p.desc,
        alt: p.alt,
        imageId,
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
    console.log(`Created ${p.id}, photo ${imageId}`);
    return id;
  } catch (err) {
    // Nothing points at the upload, so it goes. If that fails too, name it.
    await cloudinary.uploader
      .destroy(imageId)
      .catch(() => console.error(`Left behind in Cloudinary: ${imageId}`));
    throw err;
  }
}

async function main() {
  for (const [i, p] of SEED_PRODUCTS.entries()) {
    const position = i + 1;
    const existing = await db.product.findUnique({ where: { slug: p.id }, select: { id: true } });
    const productId = existing?.id ?? (await createProduct(p, position));

    await db.heroSlide.upsert({
      where: { position },
      update: {},
      create: {
        position,
        productId,
        img: p.img,
        bg: p.bg,
        boxTop: p.wide.top,
        boxBottom: p.wide.bottom,
        boxLeft: p.wide.left,
        boxRight: p.wide.right,
      },
    });
  }

  const [products, slides] = await Promise.all([db.product.count(), db.heroSlide.count()]);
  console.log(`Seeded: ${products} products, ${slides} hero slides.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
