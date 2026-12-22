-- CreateEnum
CREATE TYPE "Category" AS ENUM ('figures', 'minis', 'frames', 'lamps', 'keychains', 'desk');

-- CreateEnum
CREATE TYPE "Tag" AS ENUM ('anime', 'fantasy', 'original', 'painted', 'functional', 'gift');

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "no" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "kind" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "baseLikes" INTEGER NOT NULL DEFAULT 0,
    "tags" "Tag"[],
    "blurb" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "img" TEXT,
    "imageId" TEXT,
    "bg" TEXT NOT NULL,
    "accent" TEXT NOT NULL,
    "boxTop" DOUBLE PRECISION NOT NULL,
    "boxBottom" DOUBLE PRECISION NOT NULL,
    "boxLeft" DOUBLE PRECISION NOT NULL,
    "boxRight" DOUBLE PRECISION NOT NULL,
    "heightMm" INTEGER NOT NULL,
    "base" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "layerMm" DOUBLE PRECISION NOT NULL,
    "printMins" INTEGER NOT NULL,
    "used" TEXT NOT NULL,
    "finish" TEXT NOT NULL,
    "lead" TEXT NOT NULL,
    "videoFile" TEXT,
    "videoAlt" TEXT,
    "videoPoster" TEXT,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductPhoto" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "file" TEXT,
    "imageId" TEXT,
    "alt" TEXT NOT NULL,

    CONSTRAINT "ProductPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeroSlide" (
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "productId" TEXT NOT NULL,
    "img" TEXT,
    "imageId" TEXT,
    "bg" TEXT NOT NULL,
    "boxTop" DOUBLE PRECISION NOT NULL,
    "boxBottom" DOUBLE PRECISION NOT NULL,
    "boxLeft" DOUBLE PRECISION NOT NULL,
    "boxRight" DOUBLE PRECISION NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HeroSlide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_no_key" ON "Product"("no");

-- CreateIndex
CREATE INDEX "Product_position_idx" ON "Product"("position");

-- CreateIndex
CREATE UNIQUE INDEX "ProductPhoto_productId_position_key" ON "ProductPhoto"("productId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "HeroSlide_position_key" ON "HeroSlide"("position");

-- CreateIndex
CREATE UNIQUE INDEX "HeroSlide_productId_key" ON "HeroSlide"("productId");

-- AddForeignKey
ALTER TABLE "ProductPhoto" ADD CONSTRAINT "ProductPhoto_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Hand-written: rules Prisma's schema language cannot express.

-- The hero is fixed at six slides: positions 1 to 6, each used once (the unique
-- index above), so no one can add a seventh.
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_position_range" CHECK ("position" BETWEEN 1 AND 6);

-- Every photo is exactly one of a local file or a Cloudinary upload.
ALTER TABLE "Product" ADD CONSTRAINT "Product_one_image" CHECK (("img" IS NULL) <> ("imageId" IS NULL));
ALTER TABLE "ProductPhoto" ADD CONSTRAINT "ProductPhoto_one_image" CHECK (("file" IS NULL) <> ("imageId" IS NULL));
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_one_image" CHECK (("img" IS NULL) <> ("imageId" IS NULL));

-- Boxes are percentages of the frame, top above bottom and left of right.
ALTER TABLE "Product" ADD CONSTRAINT "Product_box" CHECK ("boxTop" >= 0 AND "boxTop" < "boxBottom" AND "boxBottom" <= 100 AND "boxLeft" >= 0 AND "boxLeft" < "boxRight" AND "boxRight" <= 100);
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_box" CHECK ("boxTop" >= 0 AND "boxTop" < "boxBottom" AND "boxBottom" <= 100 AND "boxLeft" >= 0 AND "boxLeft" < "boxRight" AND "boxRight" <= 100);
