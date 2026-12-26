import Link from "next/link";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { btn } from "@/lib/button";

/** Rendered when the product page calls notFound(), e.g. /products/no-such-piece. */
export default function ProductNotFound() {
  return (
    <PageShell>
      <Notice
        eyebrow="404"
        title="That piece isn't on the shelf."
        actions={
          <Link href="/explore" className={btn()}>
            Explore every piece
          </Link>
        }
      >
        It may have been renamed or taken down. Everything that is still available is on the
        explore page.
      </Notice>
    </PageShell>
  );
}
