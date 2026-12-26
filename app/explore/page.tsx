import { Suspense } from "react";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ExploreResults, ExploreResultsSkeleton } from "@/components/explore/explore-results";
import { ENTER, enterStep } from "@/lib/motion";

export const metadata: Metadata = {
  title: "Explore every piece · Voxel",
  description:
    "Every 3D-printed piece Voxel has made: action figures, miniatures, frames, lamps, keychains and desk pieces. Filter by category and style.",
  // one address for search engines, whatever filters are in the URL
  alternates: { canonical: "/explore" },
};

/**
 * /explore — the whole catalogue with filters.
 *
 * The filters live in the URL (/explore?cat=figures&tag=painted&sort=likes), so a
 * filtered view can be bookmarked or sent on WhatsApp, and every chip is a plain
 * <Link>: the page works with JavaScript still loading.
 *
 * searchParams is only known per request. With Cache Components on, the page reads
 * it inside <Suspense>, so the heading below is prerendered as a static shell and
 * only the results wait for the URL.
 */
export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <PageShell>
      <section className="py-section" aria-labelledby="explore-title">
        <div className="wrap">
          <div className="mb-block grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12">
            <div>
              <p
                className={`font-mono text-micro font-medium text-brass uppercase ${ENTER}`}
                style={enterStep(0)}
              >
                Explore
              </p>
              <h1
                className={`mt-3 font-display text-h2 text-balance ${ENTER}`}
                style={enterStep(1)}
                id="explore-title"
              >
                Everything off the printer so far.
              </h1>
            </div>
            {/* On a phone the intro gives way, so the search and the pieces come sooner. */}
            <p
              className={`max-w-measure text-ink-2 text-pretty max-sm:hidden ${ENTER}`}
              style={enterStep(2)}
            >
              Every piece here can be printed again, as shown or in your own size, colour
              or finish. Open one for its specs, its print time and a way to ask about it.
            </p>
          </div>

          <Suspense fallback={<ExploreResultsSkeleton />}>
            <ExploreResults searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
