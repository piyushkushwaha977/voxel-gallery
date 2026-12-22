/**
 * The admin forms' shared plumbing: the state every admin Server Action returns to
 * `useActionState`, and how a form's FormData becomes the plain object its zod
 * schema (lib/validation.ts) parses. Safe in client and server code alike.
 */
export type FormState = {
  status: "idle" | "saved" | "error";
  /** One line for the form as a whole. */
  message?: string;
  /** Per-field messages, keyed by the input's `name`. */
  fieldErrors?: Partial<Record<string, string[]>>;
};

export const IDLE: FormState = { status: "idle" };

/**
 * FormData as a plain object: one string per field, except `tags`, which repeats
 * (one checkbox per tag) and so becomes an array. Unknown keys are left for zod to
 * strip.
 */
export function formValues(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  out.tags = formData.getAll("tags").filter((v): v is string => typeof v === "string");
  return out;
}

/** The first message for a field, if it has one. */
export function fieldError(state: FormState, name: string): string | undefined {
  return state.fieldErrors?.[name]?.[0];
}
