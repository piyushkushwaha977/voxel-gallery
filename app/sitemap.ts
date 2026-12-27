import type { MetadataRoute } from "next";
import { productHref } from "@/lib/catalog";
import { getAllProducts } from "@/lib/catalog-data";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /sitemap.xml: the pages a search engine should list, each piece with its main photo.
 * It reads the same cached list as the shop, so a hidden piece is never in it and an
 * admin's save brings it up to date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllProducts();
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/explore") },
    { url: absoluteUrl("/privacy") },
    { url: absoluteUrl("/terms") },
    ...products.map((p) => ({
      url: absoluteUrl(productHref(p)),
      images: [absoluteUrl(p.image.w896)],
    })),
  ];
}
