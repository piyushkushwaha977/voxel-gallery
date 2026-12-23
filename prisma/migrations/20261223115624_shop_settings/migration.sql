-- CreateTable
CREATE TABLE "ShopSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "whatsapp" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopSettings_pkey" PRIMARY KEY ("id")
);

-- Hand-written: rules Prisma's schema language cannot express.

-- One row, always: every write is to id 1.
ALTER TABLE "ShopSettings" ADD CONSTRAINT "ShopSettings_one_row" CHECK ("id" = 1);

-- wa.me takes the country code and the number, digits only.
ALTER TABLE "ShopSettings" ADD CONSTRAINT "ShopSettings_whatsapp_digits" CHECK ("whatsapp" ~ '^[1-9][0-9]{10,14}$');

-- The row itself, with the number the site has always shown, so there is never a moment
-- (or a new database) without one. The admin changes it at /admin/settings.
INSERT INTO "ShopSettings" ("id", "whatsapp", "updatedAt") VALUES (1, '916260977854', CURRENT_TIMESTAMP);
