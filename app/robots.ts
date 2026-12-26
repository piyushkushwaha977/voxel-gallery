import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /robots.txt. The admin panel is deliberately not listed: this file is public, and to
 * anyone but an admin the panel does not exist (it is a 404, and marked noindex).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
