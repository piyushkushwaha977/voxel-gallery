import { fieldError, type FormState } from "@/lib/admin-form";
import { cn } from "@/lib/utils";
import { ERROR, HINT, LABEL } from "./styles";

/** One labelled control in an admin form, with its error, or else its hint, below. */
export function Field({
  name,
  label,
  state,
  hint,
  className,
  children,
}: {
  name: string;
  label: string;
  state: FormState;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const error = fieldError(state, name);
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <label htmlFor={`f-${name}`} className={LABEL}>
        {label}
      </label>
      {children}
      {error ? (
        <p className={ERROR} id={`f-${name}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className={HINT} id={`f-${name}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The props an input needs to tie it to its Field: id, name and the error state. Say
 * `hinted` when the Field has a hint, so a screen reader reads it with the input.
 */
export function bind(name: string, state: FormState, hinted = false) {
  const error = fieldError(state, name);
  return {
    id: `f-${name}`,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `f-${name}-error` : hinted ? `f-${name}-hint` : undefined,
  } as const;
}
