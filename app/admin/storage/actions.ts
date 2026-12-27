"use server";

import { refresh } from "next/cache";
import { adminOrError } from "@/lib/admin-action";
import { formValues, type FormState } from "@/lib/admin-form";
import { cloudinaryReason, deleteUpload } from "@/lib/cloudinary";
import { formatBytes } from "@/lib/format";
import { readUploads, type SortedUploads, type Upload } from "@/lib/uploads";
import { DeleteUploadsSchema } from "@/lib/validation";

/** How many deletes run side by side. */
const AT_ONCE = 10;

/**
 * Deletes the unused uploads the admin was shown, for good. Which of them may go is
 * worked out again here, from Cloudinary and the database as they are now: one that a
 * piece has started to use since, or that is not old enough, stays.
 */
export async function deleteUnusedUploads(_prev: FormState, formData: FormData): Promise<FormState> {
  const denied = await adminOrError();
  if (denied) return denied;

  const parsed = DeleteUploadsSchema.safeParse(formValues(formData));
  if (!parsed.success) return { status: "error", message: "The list did not arrive. Reload the page and try again." };
  const shown = new Set(parsed.data.ids);

  let uploads: SortedUploads;
  try {
    uploads = await readUploads();
  } catch (err) {
    console.error("Could not list the uploads:", cloudinaryReason(err));
    return { status: "error", message: "Cloudinary did not answer, so nothing was deleted. Try again in a minute." };
  }
  if (uploads.wrongDatabase) {
    return { status: "error", message: "The shop uses none of these files, so nothing was deleted. Check its database." };
  }

  const going = uploads.removable.filter((file) => shown.has(file.id));
  const deleted: Upload[] = [];
  for (let i = 0; i < going.length; i += AT_ONCE) {
    await Promise.all(
      going.slice(i, i + AT_ONCE).map(async (file) => {
        try {
          await deleteUpload(file.id, file.kind);
          deleted.push(file);
        } catch (err) {
          console.error("Could not delete an unused upload:", file.id, cloudinaryReason(err));
        }
      }),
    );
  }

  refresh();
  const failed = going.length - deleted.length;
  if (failed) {
    return {
      status: "error",
      message: `Deleted ${deleted.length} of ${going.length}. Cloudinary did not delete the rest, so try again.`,
    };
  }
  if (!deleted.length) return { status: "saved", message: "Nothing was deleted: every file is in use now, or already gone." };
  const freed = formatBytes(deleted.reduce((sum, file) => sum + file.bytes, 0));
  return {
    status: "saved",
    message: `Deleted ${deleted.length} ${deleted.length === 1 ? "file" : "files"}, ${freed}.`,
  };
}
