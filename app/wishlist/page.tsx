import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { WISHLIST_GRID, WishlistGrid } from "@/components/wishlist/wishlist-grid";
import { getAllProducts } from "@/lib/catalog-data";
import { getMyLikedSlugs } from "@/lib/likes";
import { ENTER, enterStep } from "@/lib/motion";

export const metadata: Metadata = {
  title: "Your wishlist · Voxel",
  description: "The pieces you have liked on Voxel.",
  robots: { index: false },
};

/**
 * /wishlist — the pieces the visitor has liked. proxy.ts sends anyone signed out to
 * log in first, so by the time this renders there is a session.
 *
 * The heading is static and prerenders; the list reads the session, so it streams in
 * behind <Suspense>. Both reads are cached (lib/likes.ts, lib/catalog-data.ts).
 */
export default function WishlistPage() {
  return (
    <PageShell>
      <section className="py-section" aria-labelledby="wishlist-title">
        <div className="wrap">
          <div className="mb-block grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12">
            <div>
              <p
                className={`font-mono text-micro font-medium text-brass uppercase ${ENTER}`}
                style={enterStep(0)}
              >
                Wishlist
              </p>
              <h1
                className={`mt-3 font-display text-h2 text-balance ${ENTER}`}
                style={enterStep(1)}
                id="wishlist-title"
              >
                The pieces you liked.
              </h1>
            </div>
            <p
              className={`max-w-measure text-ink-2 text-pretty max-sm:hidden ${ENTER}`}
              style={enterStep(2)}
            >
              Every heart you tap lands here. Ask about any of them on WhatsApp whenever
              you are ready.
            </p>
          </div>

          <Suspense fallback={<WishlistSkeleton />}>
            <WishlistItems />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}

async function WishlistItems() {
  const [slugs, products] = await Promise.all([getMyLikedSlugs(), getAllProducts()]);
  const byId = new Map(products.map((p) => [p.id, p]));
  // newest like first; a slug whose product has gone is skipped
  return <WishlistGrid products={slugs.flatMap((s) => byId.get(s) ?? [])} />;
}

function WishlistSkeleton() {
  return (
    <div className={WISHLIST_GRID} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="aspect-[4/5] rounded-lg border border-line bg-bg-2" />
      ))}
    </div>
  );
}
