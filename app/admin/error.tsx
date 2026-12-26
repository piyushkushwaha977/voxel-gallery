"use client";

import { AdminTitle } from "@/components/admin/admin-title";
import { btn } from "@/lib/button";

/** An admin page that failed to render, inside the panel so the sidebar stays usable. */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <AdminTitle
        eyebrow="Something broke"
        title="This page didn't load."
        lede="Usually the database did not answer. Nothing you saved before this is lost."
        action={
          <button type="button" className={btn()} onClick={() => retry()}>
            Try again
          </button>
        }
      />
    </div>
  );
}
