import { getLikeCounts, getMyLikedSlugs } from "@/lib/likes";

/**
 * GET /api/likes — what the like buttons need, fetched once per visit: real like
 * counts per piece (for everyone), and the signed-in visitor's own liked pieces (an
 * empty list when signed out). Both come from cached reads (lib/likes.ts), so this
 * normally costs no query. Never cached by the browser or a CDN: it is per visitor.
 */
export async function GET() {
  const [counts, liked] = await Promise.all([getLikeCounts(), getMyLikedSlugs()]);
  return Response.json({ counts, liked }, { headers: { "Cache-Control": "private, no-store" } });
}
