"use client";

import { Notice } from "@/components/layout/notice";
import { btn } from "@/lib/button";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

/**
 * The last resort: the root layout itself failed (it reads the products, so a database
 * that cannot be reached ends up here). It replaces the whole document, so there is no
 * header, no shop data and no theme choice; the colours follow the device. It gives no
 * email address either: that is a setting in the database it could not read.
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
              <button type="button" className={btn()} onClick={() => retry()}>
                Try again
              </button>
            }
          >
            The problem is on my side, not yours. Try again in a moment.
          </Notice>
        </main>
      </body>
    </html>
  );
}
