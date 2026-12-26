"use client";

import { useRef, useState, useTransition } from "react";
import { IDLE, type FormState } from "@/lib/admin-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormStatus } from "./form-status";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/** The button that deletes something, here and on a piece's own page. */
export const DANGER = cn(btn({ variant: "ghost", size: "sm" }), "border-like text-like hover:border-like");

const FAILED: FormState = { status: "error", message: "That did not go through. Try again." };

/**
 * A small admin form in a dialog. It stays open, with what was typed, while the server
 * has something to say about it, and closes once the server has saved; `onDone` then
 * gets the result to show on the page.
 *
 * Submitted through onSubmit for the reason given in product-form.tsx.
 */
export function FormDialog({
  trigger,
  title,
  lede,
  submit,
  danger = false,
  action,
  onDone,
  afterDone,
  children,
}: {
  trigger: React.ReactNode;
  title: string;
  lede?: string;
  submit: string;
  danger?: boolean;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  onDone: (result: FormState) => void;
  /** Where the focus goes after a save that removes the trigger itself. */
  afterDone?: () => void;
  children: (state: FormState) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(IDLE);
  const [pending, startTransition] = useTransition();
  const saved = useRef(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        saved.current = false;
        setState(IDLE);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-card sm:max-w-md"
        {...(lede ? {} : { "aria-describedby": undefined })}
        onCloseAutoFocus={(e) => {
          if (!saved.current || !afterDone) return;
          e.preventDefault();
          afterDone();
        }}
      >
        <DialogHeader>
          <DialogTitle className="pr-8 font-display text-title">{title}</DialogTitle>
          {lede ? <DialogDescription className="text-ui text-ink-2">{lede}</DialogDescription> : null}
        </DialogHeader>
        <form
          noValidate
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(async () => {
              const result = await action(IDLE, data).catch(() => FAILED);
              // React loses the transition at the await. Taking it up again closes the
              // dialog in the same moment as the page behind it shows the change.
              startTransition(() => {
                if (result.status === "saved") {
                  saved.current = true;
                  setOpen(false);
                  onDone(result);
                } else {
                  setState(result);
                }
              });
            });
          }}
        >
          {children(state)}
          <FormStatus state={state} />
          <DialogFooter className="mx-0 mb-0 gap-3 rounded-none border-0 bg-transparent p-0">
            <DialogClose asChild>
              <button type="button" className={btn({ variant: "ghost", size: "sm" })} disabled={pending}>
                Cancel
              </button>
            </DialogClose>
            <button type="submit" className={danger ? DANGER : btn({ size: "sm" })} disabled={pending}>
              {pending ? (danger ? "Deleting…" : "Saving…") : submit}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
