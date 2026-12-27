"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { deleteUnusedUploads } from "@/app/admin/storage/actions";
import { IDLE } from "@/lib/admin-form";
import { MAX_DELETE_UPLOADS } from "@/lib/validation";
import { DANGER, FormDialog } from "./form-dialog";
import { FormStatus } from "./form-status";
import { HINT, PANEL } from "./styles";
import { cn } from "@/lib/utils";

/** An unused upload, ready to show: its size and date are already worded. */
export type UnusedUpload = {
  id: string;
  kind: "image" | "video";
  /** A small picture of it; for a video, its first frame. */
  picture: string;
  size: string;
  uploaded: string;
};

const HEADING = "removable-title";

function Files({ files }: { files: UnusedUpload[] }) {
  return (
    <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
      {files.map((file) => (
        <li
          key={`${file.kind}:${file.id}`}
          className="grid min-w-0 grid-cols-[80px_minmax(0,1fr)] items-center gap-4 rounded-lg border border-line p-3"
        >
          <img
            src={file.picture}
            alt=""
            width={80}
            height={80}
            loading="lazy"
            decoding="async"
            className="size-20 rounded-md bg-bg-2 object-cover"
          />
          <div className="grid min-w-0 gap-1">
            <p className="text-ui">
              {file.kind === "video" ? "Video" : "Photo"} · {file.size}
            </p>
            <p className="text-mini text-ink-3">Uploaded {file.uploaded}</p>
            <p className="truncate font-mono text-mini tracking-mini text-ink-3" title={file.id}>
              {file.id}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * The uploads no piece and no hero slide uses: the ones that can be deleted, with the
 * button that does it, and the ones still too new to touch.
 */
export function UnusedUploads({
  removable,
  removableSize,
  recent,
  settledAfterHours,
}: {
  removable: UnusedUpload[];
  /** The size of all of `removable` together. */
  removableSize: string;
  recent: UnusedUpload[];
  settledAfterHours: number;
}) {
  const [status, setStatus] = useState(IDLE);
  const batch = removable.slice(0, MAX_DELETE_UPLOADS);
  const later = removable.length - batch.length;
  const count = `${batch.length} ${batch.length === 1 ? "file" : "files"}`;

  return (
    <>
      <section className={PANEL} aria-labelledby={HEADING}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid gap-2">
            <h2 tabIndex={-1} className="font-display text-title" id={HEADING}>
              Ready to delete{removable.length ? ` · ${removableSize}` : ""}
            </h2>
            <p className={cn(HINT, "max-w-measure-long")}>
              {removable.length
                ? "No piece and no hero slide uses these files. Deleting them changes nothing in the shop."
                : recent.length
                  ? "Nothing yet."
                  : "Nothing to clean up."}
              {later ? ` These are the oldest ${batch.length}; ${later} more come up after them.` : ""}
            </p>
            <FormStatus state={status} className="min-h-5" />
          </div>
          {batch.length ? (
            <FormDialog
              trigger={
                <button type="button" className={DANGER}>
                  Delete {count}
                </button>
              }
              title={`Delete ${count}?`}
              lede="They are deleted from Cloudinary for good. This can't be undone."
              submit="Delete for good"
              danger
              action={deleteUnusedUploads}
              onDone={setStatus}
              afterDone={() => document.getElementById(HEADING)?.focus()}
            >
              {() => <input type="hidden" name="ids" value={JSON.stringify(batch.map((file) => file.id))} />}
            </FormDialog>
          ) : null}
        </div>
        {batch.length ? <Files files={batch} /> : null}
      </section>

      {recent.length ? (
        <section className={PANEL} aria-labelledby="recent-title">
          <div className="grid gap-2">
            <h2 className="font-display text-title" id="recent-title">
              Too new to delete
            </h2>
            <p className={cn(HINT, "max-w-measure-long")}>
              Uploaded in the last {settledAfterHours} hours, so they may belong to a form that is
              still open. If nothing uses them by then, they move up to the list above.
            </p>
          </div>
          <Files files={recent} />
        </section>
      ) : null}
    </>
  );
}
