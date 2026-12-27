import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

/**
 * The shop's settings (the one-row `ShopSettings` table), as the shop reads them.
 *
 * Cached like the catalogue (lib/catalog-data.ts): read at build time and again only
 * after /admin/settings saves, which calls updateTag(SETTINGS_TAG). Client components
 * get the same details from ContactProvider instead.
 */
export const SETTINGS_TAG = "settings";

/** How a visitor reaches the shop. */
export type Contact = {
  /** The number every "ask" button opens: country code first, digits only. */
  whatsapp: string;
  email: string;
  /** The bare name: no @, no link around it. */
  instagram: string;
};

export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("max");
  return db.shopSettings.findUniqueOrThrow({
    where: { id: 1 },
    select: { whatsapp: true, email: true, instagram: true },
  });
}
