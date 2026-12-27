-- The email address and the Instagram name join the WhatsApp number as settings the
-- admin edits. Written by hand: the table already holds its one row, so each column
-- arrives with the value the site has always shown, and then loses that default, so
-- nothing but the row itself says what the shop's address is.
-- One transaction: all of it happens, or none.
BEGIN;

ALTER TABLE "ShopSettings"
    ADD COLUMN "email" TEXT NOT NULL DEFAULT 'madebyvoxel@gmail.com',
    ADD COLUMN "instagram" TEXT NOT NULL DEFAULT 'voxelco.3d';

ALTER TABLE "ShopSettings"
    ALTER COLUMN "email" DROP DEFAULT,
    ALTER COLUMN "instagram" DROP DEFAULT;

-- Rules Prisma's schema language cannot express. The form checks more closely
-- (SettingsSchema in lib/validation.ts); these stop a value no link could use.

-- One @, something on both sides, a dot in the domain, no spaces, lowercase.
ALTER TABLE "ShopSettings" ADD CONSTRAINT "ShopSettings_email_shape" CHECK ("email" ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' AND "email" = lower("email"));

-- The bare name, never "@name" or a link: 1 to 30 lowercase letters, digits, dots and underscores.
ALTER TABLE "ShopSettings" ADD CONSTRAINT "ShopSettings_instagram_name" CHECK ("instagram" ~ '^[a-z0-9._]{1,30}$');

COMMIT;
