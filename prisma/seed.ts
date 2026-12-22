/**
 * Seeds the six opening pieces and their six hero slides: `npm run db:seed`.
 *
 * Create-only: a piece or slide that already exists is left exactly as it is, so a
 * second run never undoes an admin's edits. The hero gets its six slides here and
 * nowhere else; the database refuses a seventh (see the products_and_hero_slides
 * migration).
 *
 * Runs under tsx, outside Next.js, so it builds its own client rather than importing
 * lib/db.ts (which is server-only), and loads the same env files as prisma.config.ts.
 */
import { config } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../lib/generated/prisma/client";
import { SEED_PRODUCTS } from "./seed-data";

config({ path: [".env.local", ".env"], quiet: true });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set: add it to .env.local (see .env.example).");
const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });

async function main() {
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
        baseLikes: p.likes,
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
        videoFile: p.video?.file ?? null,
        videoAlt: p.video?.alt ?? null,
        videoPoster: p.video?.poster ?? null,
        position,
        photos: {
          create: (p.photos ?? []).map((ph, k) => ({
            position: k + 1,
            file: ph.file,
            alt: ph.alt,
          })),
        },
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

  const [products, slides] = await Promise.all([db.product.count(), db.heroSlide.count()]);
  console.log(`Seeded: ${products} products, ${slides} hero slides.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
