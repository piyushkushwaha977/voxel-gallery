import "server-only";

/**
 * The shop's public address, without a trailing slash. Search engines and link
 * previews need full addresses, so the sitemap, robots.txt and the metadata read it.
 *
 * Set SITE_URL on the host once there is a domain, before building: these files are
 * made at build time. Without it, Vercel's own address is used, and localhost here.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** A path on the site as a full address. One that is already full comes back unchanged. */
export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString();
