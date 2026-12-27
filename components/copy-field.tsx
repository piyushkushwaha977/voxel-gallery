"use client";

import { useRef } from "react";
import { useContact } from "@/components/contact-provider";
import { useCopy } from "@/hooks/use-copy";
import { cn } from "@/lib/utils";

/**
 * The shop's email address with a Copy button inside the same frame: a mailto link
 * for anyone with a mail client, and one tap for everyone else. 52px tall, the same as
 * a primary button, so it sits in a button row without breaking the line.
 */
export function CopyField({ className }: { className?: string }) {
  const copy = useCopy();
  const { email } = useContact();
  const emailRef = useRef<HTMLAnchorElement>(null);

  return (
    <span
      className={cn(
        "inline-flex min-h-13 max-w-full items-center gap-1 rounded-md border border-dashed border-line-2 py-1 pr-1 pl-4",
        className,
      )}
    >
      <a
        className="min-w-0 truncate rounded-sm font-mono text-mini tracking-mini no-underline transition-colors hover:text-mat-ink"
        ref={emailRef}
        href={`mailto:${email}`}
      >
        {email}
      </a>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-sm bg-bg-2 px-3 text-ui font-semibold transition-[background-color,transform] hover:bg-line active:translate-y-px"
        onClick={() => void copy(email, emailRef.current)}
      >
        Copy
      </button>
    </span>
  );
}
