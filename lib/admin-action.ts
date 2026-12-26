import "server-only";
import { z } from "zod";
import type { FormState } from "@/lib/admin-form";
import { AuthError, requireAdmin } from "@/lib/auth";

/*
 * What every admin Server Action starts with. They live here rather than next to the
 * actions because a "use server" file may only export the actions themselves.
 */

/** Null for an admin; for anyone else, the answer the action has to return at once. */
export async function adminOrError(): Promise<FormState | null> {
  try {
    await requireAdmin();
    return null;
  } catch (err) {
    if (err instanceof AuthError) return { status: "error", message: err.message };
    throw err;
  }
}

/** A failed parse as the form's state: one line, and a message under each field. */
export function invalid(error: z.ZodError): FormState {
  return {
    status: "error",
    message: "Check the highlighted fields.",
    fieldErrors: z.flattenError(error).fieldErrors as FormState["fieldErrors"],
  };
}

/** The same, for a problem only the database could tell: one field and its message. */
export function invalidField(name: string, message: string): FormState {
  return {
    status: "error",
    message: "Check the highlighted fields.",
    fieldErrors: { [name]: [message] },
  };
}

/** The list with one item a place further up or down; null if it is at that end already. */
export function moveOne<T>(list: T[], from: number, direction: "up" | "down"): T[] | null {
  const to = direction === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= list.length) return null;
  const next = [...list];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
