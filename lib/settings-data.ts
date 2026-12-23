import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

/**
 * The shop's settings (the one-row `ShopSettings` table), as the shop reads them.
 *
 * Cached like the catalogue (lib/catalog-data.ts): read at build time and again only
 * after /admin/settings saves, which calls updateTag(SETTINGS_TAG). Client components
 * get the number from ContactProvider instead.
 */
export const SETTINGS_TAG = "settings";

/** The WhatsApp number every "ask" button opens: country code first, digits only. */
export async function getWhatsappNumber(): Promise<string> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("max");
  const { whatsapp } = await db.shopSettings.findUniqueOrThrow({
    where: { id: 1 },
    select: { whatsapp: true },
  });
  return whatsapp;
}
