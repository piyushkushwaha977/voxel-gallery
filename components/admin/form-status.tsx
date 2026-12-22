import type { FormState } from "@/lib/admin-form";
import { cn } from "@/lib/utils";

/** An admin form's one-line outcome, announced to screen readers as it changes. */
export function FormStatus({ state, className }: { state: FormState; className?: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn("text-mini", state.status === "error" ? "text-like" : "text-ink-2", className)}
    >
      {state.message ?? ""}
    </p>
  );
}
