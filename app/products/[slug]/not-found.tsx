import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { btn } from "@/lib/button";

/** Rendered when the product page calls notFound(), e.g. /products/no-such-piece. */
export default function ProductNotFound() {
  return (
    <PageShell>
      <section className="wrap grid justify-items-start gap-5 py-section">
        <p className="font-mono text-micro font-medium text-brass uppercase">404</p>
        <h1 className="font-display text-h2 text-balance">That piece isn&apos;t on the shelf.</h1>
        <p className="max-w-measure text-ink-2">
          It may have been renamed or taken down. Everything that is still available is on
          the explore page.
        </p>
        <Link href="/explore" className={btn()}>
          Explore every piece
        </Link>
      </section>
    </PageShell>
  );
}
