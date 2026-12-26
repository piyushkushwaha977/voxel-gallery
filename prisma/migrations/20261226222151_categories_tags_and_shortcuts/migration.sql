-- Categories and tags stop being fixed lists (two enums) and become tables the admin
-- edits, and the search shortcuts join them. Reordered and extended by hand, so that
-- every product's category and tags are copied across before the old columns go.
-- One transaction: all of it happens, or none.
BEGIN;

-- A table and a type cannot share a name, so the enums step aside until they are read.
ALTER TYPE "Category" RENAME TO "OldCategory";
ALTER TYPE "Tag" RENAME TO "OldTag";

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "words" TEXT[],
    "position" INTEGER NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "words" TEXT[],
    "position" INTEGER NOT NULL,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shortcut" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "categoryId" TEXT,
    "tagId" TEXT,
    "maxPrice" INTEGER,
    "mostLiked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Shortcut_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ProductToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ProductToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- The lists as the code had them: same addresses, names, order and search words. A new
-- database starts with these too, so the seed's six pieces have somewhere to go.
INSERT INTO "Category" ("id", "name", "words", "position") VALUES
    ('figures',   'Action figures', ARRAY['statue', 'toy', 'doll', 'collectible'], 1),
    ('minis',     'Miniatures',     ARRAY['mini'], 2),
    ('frames',    'Frames',         ARRAY['photo', 'picture', 'wall', 'poster'], 3),
    ('lamps',     'Lamps',          ARRAY['light', 'glow'], 4),
    ('keychains', 'Keychains',      ARRAY['key', 'keyring', 'bag'], 5),
    ('desk',      'Desk pieces',    ARRAY['office'], 6);

INSERT INTO "Tag" ("id", "name", "words", "position") VALUES
    ('anime',      'Anime',            ARRAY['manga'], 1),
    ('fantasy',    'Fantasy',          ARRAY[]::TEXT[], 2),
    ('original',   'Original designs', ARRAY[]::TEXT[], 3),
    ('painted',    'Hand-painted',     ARRAY['paint', 'handmade'], 4),
    ('functional', 'Functional',       ARRAY[]::TEXT[], 5),
    ('gift',       'Gift-ready',       ARRAY['present', 'birthday', 'anniversary'], 6);

INSERT INTO "Shortcut" ("id", "label", "position", "categoryId", "tagId", "maxPrice", "mostLiked") VALUES
    ('start-gift',   'A gift',       1, NULL,    'gift',  NULL, false),
    ('start-budget', 'Under ₹1,000', 2, NULL,    NULL,    1000, false),
    ('start-anime',  'Anime fans',   3, NULL,    'anime', NULL, false),
    ('start-lamps',  'Lights up',    4, 'lamps', NULL,    NULL, false),
    ('start-desk',   'For my desk',  5, 'desk',  NULL,    NULL, false),
    ('start-liked',  'Most loved',   6, NULL,    NULL,    NULL, true);

-- Every product's category and tags, by the same strings.
ALTER TABLE "Product" ADD COLUMN "categoryId" TEXT;
UPDATE "Product" SET "categoryId" = "category"::TEXT;
ALTER TABLE "Product" ALTER COLUMN "categoryId" SET NOT NULL;

INSERT INTO "_ProductToTag" ("A", "B")
SELECT DISTINCT p."id", t::TEXT FROM "Product" p CROSS JOIN LATERAL unnest(p."tags") AS t;

-- Only now the old columns and their types.
ALTER TABLE "Product" DROP COLUMN "category", DROP COLUMN "tags";
DROP TYPE "OldCategory";
DROP TYPE "OldTag";

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_name_key" ON "Tag"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Shortcut_label_key" ON "Shortcut"("label");

-- CreateIndex
CREATE INDEX "_ProductToTag_B_index" ON "_ProductToTag"("B");

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");

-- AddForeignKey
ALTER TABLE "Shortcut" ADD CONSTRAINT "Shortcut_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shortcut" ADD CONSTRAINT "Shortcut_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProductToTag" ADD CONSTRAINT "_ProductToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProductToTag" ADD CONSTRAINT "_ProductToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Hand-written: a rule Prisma's schema language cannot express.

-- A shortcut opens exactly one thing.
ALTER TABLE "Shortcut" ADD CONSTRAINT "Shortcut_opens_one" CHECK (num_nonnulls("categoryId", "tagId", "maxPrice") + "mostLiked"::INTEGER = 1);

COMMIT;
