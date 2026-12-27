import { Suspense } from "react";
import { getAdminAllowance, getAdminUploads } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { UnusedUploads, type UnusedUpload } from "@/components/admin/unused-uploads";
import { formatBytes } from "@/lib/format";
import { squareImage, videoClip } from "@/lib/images";
import { SETTLED_AFTER_HOURS, type Upload } from "@/lib/uploads";
import { UPLOAD_ROOT } from "@/lib/validation";

const UPLOADED = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

const NOTE = "rounded-md border border-dashed border-line-2 px-6 py-10 text-center text-ui text-ink-2";

/**
 * /admin/storage — the shop's files on Cloudinary, and the ones nothing uses. A save
 * already deletes what it replaces; this is for what a save never sees, such as a photo
 * uploaded in a form that was then closed.
 */
export default function AdminStoragePage() {
  return (
    <>
      <AdminTitle
        eyebrow="Storage"
        title="What takes up space."
        lede="Photos and videos are kept on Cloudinary. One that you upload and never save, or swap before saving, stays there without being used. You can delete those here."
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Asking Cloudinary…</p>}>
        <Storage />
      </Suspense>
    </>
  );
}

const total = (files: Upload[]) => formatBytes(files.reduce((sum, file) => sum + file.bytes, 0));

function toRow(file: Upload): UnusedUpload {
  return {
    id: file.id,
    kind: file.kind,
    picture:
      (file.kind === "video" ? videoClip(null, null, file.id)?.poster : null) ??
      squareImage(null, file.id).w560,
    size: formatBytes(file.bytes),
    uploaded: UPLOADED.format(file.uploadedAt),
  };
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="grid content-start gap-2 rounded-lg border border-line bg-bg-2 p-card">
      <dt className="font-mono text-micro text-ink-3 uppercase">{label}</dt>
      <dd className="font-display text-h3 tabular-nums">{value}</dd>
      <dd className="text-mini text-ink-3">{detail}</dd>
    </div>
  );
}

async function Storage() {
  const [uploads, allowance] = await Promise.all([getAdminUploads(), getAdminAllowance()]);
  if (!uploads) {
    return <p className={NOTE}>Cloudinary did not answer. Reload the page in a minute.</p>;
  }
  const { used, removable, recent, wrongDatabase } = uploads;
  const unused = removable.length + recent.length;

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="In use"
          value={total(used)}
          detail={`${used.length} ${used.length === 1 ? "file" : "files"} on products and the hero`}
        />
        <Stat
          label="Not used"
          value={unused ? total([...removable, ...recent]) : "None"}
          detail={unused ? `${unused} ${unused === 1 ? "file" : "files"}` : "Every file is in use"}
        />
        <Stat
          label="Cloudinary allowance"
          value={allowance === null ? "Unknown" : `${allowance.toFixed(1)}%`}
          detail={allowance === null ? "Cloudinary did not say" : "used this month, for storage and for showing photos"}
        />
      </dl>
      {wrongDatabase ? (
        <p className={NOTE}>
          The shop uses none of the {recent.length} files in the Cloudinary folder “{UPLOAD_ROOT}”, so
          they may belong to another copy of it. Nothing can be deleted here until a product uses
          one of them.
        </p>
      ) : (
        <UnusedUploads
          removable={removable.map(toRow)}
          removableSize={total(removable)}
          recent={recent.map(toRow)}
          settledAfterHours={SETTLED_AFTER_HOURS}
        />
      )}
    </>
  );
}
