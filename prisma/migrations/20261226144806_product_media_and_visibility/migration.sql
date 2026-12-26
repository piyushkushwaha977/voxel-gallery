-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "hidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "videoId" TEXT;

-- Hand-written: a rule Prisma's schema language cannot express.

-- A product's clip is a file in public/video or a Cloudinary upload, never both.
ALTER TABLE "Product" ADD CONSTRAINT "Product_one_video" CHECK ("videoFile" IS NULL OR "videoId" IS NULL);
