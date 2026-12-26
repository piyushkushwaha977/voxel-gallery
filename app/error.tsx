"use client";

import Link from "next/link";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { btn } from "@/lib/button";

/** Shown in place of a page that failed to render. `retry` asks the server again. */
export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageShell>
      <div role="alert">
        <Notice
          eyebrow="Something broke"
          title="This page didn't load."
          actions={
            <>
              <button type="button" className={btn()} onClick={() => retry()}>
                Try again
              </button>
              <Link href="/explore" className={btn({ variant: "ghost" })}>
                Explore every piece
              </Link>
            </>
          }
        >
          The problem is on my side, not yours. Try again in a moment, and if it keeps
          happening, message me and I&apos;ll help you from there.
        </Notice>
      </div>
    </PageShell>
  );
}
