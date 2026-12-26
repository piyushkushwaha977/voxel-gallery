import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { btn } from "@/lib/button";

export const metadata: Metadata = {
  title: "Page not found · Voxel",
};

/**
 * Every address the site does not know, and /admin for anyone who is not an admin
 * (proxy.ts sends them here). Next loads this file's client components with every page,
 * so it uses only what the shop's pages already have.
 */
export default function NotFound() {
  return (
    <PageShell>
      <Notice
        eyebrow="404"
        title="There is no page here."
        actions={
          <>
            <Link href="/explore" className={btn()}>
              Explore every piece
            </Link>
            <Link href="/" className={btn({ variant: "ghost" })}>
              Go to the home page
            </Link>
          </>
        }
      >
        The link may be old, or the address has a typo. You can search for a piece at the
        top of the page, or start from one of these.
      </Notice>
    </PageShell>
  );
}
