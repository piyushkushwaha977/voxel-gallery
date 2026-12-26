"use client";

import { Notice } from "@/components/layout/notice";
import { btn } from "@/lib/button";
import { fontVariables } from "@/lib/fonts";
import { CONTACT } from "@/lib/site-config";
import "./globals.css";

/**
 * The last resort: the root layout itself failed (it reads the products, so a database
 * that cannot be reached ends up here). It replaces the whole document, so there is no
 * header, no shop data and no theme choice; the colours follow the device.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <title>Something broke · Voxel</title>
        <main role="alert">
          <Notice
            eyebrow="Voxel"
            title="The shop didn't load."
            actions={
              <>
                <button type="button" className={btn()} onClick={() => retry()}>
                  Try again
                </button>
                <a href={`mailto:${CONTACT.email}`} className={btn({ variant: "ghost" })}>
                  Email me
                </a>
              </>
            }
          >
            The problem is on my side, not yours. Try again in a moment, or write to{" "}
            {CONTACT.email}.
          </Notice>
        </main>
      </body>
    </html>
  );
}
