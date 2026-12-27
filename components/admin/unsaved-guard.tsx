"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormState } from "@/lib/admin-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { btn } from "@/lib/button";

/*
 * Asks before a page with unsaved changes is left. <UnsavedGuard> wraps the admin, a form
 * reports to it through useUnsavedChanges(), and the links that leave a page are
 * <AdminLink>. Closing the tab or reloading gets the browser's own question.
 *
 * The browser's Back button is not caught: there is no reliable way to stop it.
 */

type Guard = {
  /** Adds a form's "has it changed?", and returns how to take it away again. */
  watch: (changed: () => boolean) => () => void;
  /** True when leaving has to wait: the question is on screen, about going to `href`. */
  hold: (href: string) => boolean;
};

const GuardContext = createContext<Guard | null>(null);

export function UnsavedGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [forms] = useState(() => new Set<() => boolean>());
  /** Where the link that was stopped goes. Kept while the dialog closes. */
  const [href, setHref] = useState("");
  const [open, setOpen] = useState(false);

  const [guard] = useState<Guard>(() => ({
    watch: (changed) => {
      forms.add(changed);
      return () => forms.delete(changed);
    },
    hold: (to) => {
      if (![...forms].some((changed) => changed())) return false;
      setHref(to);
      setOpen(true);
      return true;
    },
  }));

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if ([...forms].some((changed) => changed())) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [forms]);

  return (
    <GuardContext value={guard}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5 p-card sm:max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="font-display text-title">Leave without saving?</DialogTitle>
            <DialogDescription className="text-ui text-ink-2">
              What you changed on this page has not been saved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mx-0 mb-0 gap-3 rounded-none border-0 bg-transparent p-0">
            <button
              type="button"
              className={btn({ variant: "ghost", size: "sm" })}
              onClick={() => {
                setOpen(false);
                router.push(href);
              }}
            >
              Leave the page
            </button>
            <button type="button" className={btn({ size: "sm" })} onClick={() => setOpen(false)}>
              Keep editing
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </GuardContext>
  );
}

/** A link out of an admin page: it waits for an answer while a form has unsaved changes. */
export function AdminLink({
  href,
  ...rest
}: Omit<React.ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const guard = useContext(GuardContext);
  return (
    <Link
      href={href}
      onNavigate={(e) => {
        if (guard?.hold(href)) e.preventDefault();
      }}
      {...rest}
    />
  );
}

/** Everything the form would send, as one string to compare. */
function snapshot(form: HTMLFormElement): string {
  return JSON.stringify([...new FormData(form).entries()].filter(([, v]) => typeof v === "string"));
}

/**
 * Reports a form's unsaved changes: whether it would send something other than when it
 * was opened, or last saved. Give the returned ref to the <form>.
 */
export function useUnsavedChanges(state: FormState) {
  const formRef = useRef<HTMLFormElement>(null);
  const saved = useRef<string | null>(null);
  const lastSave = useRef<FormState | null>(null);
  const guard = useContext(GuardContext);

  // Next keeps a page that was left, hidden, and its effects run again when it comes
  // back, maybe with changes still in the form. So each snapshot is taken only once.
  useEffect(() => {
    if (formRef.current) saved.current ??= snapshot(formRef.current);
  }, []);

  useEffect(() => {
    if (state.status !== "saved" || state === lastSave.current || !formRef.current) return;
    lastSave.current = state;
    saved.current = snapshot(formRef.current);
  }, [state]);

  useEffect(
    () => guard?.watch(() => formRef.current !== null && snapshot(formRef.current) !== saved.current),
    [guard],
  );

  return formRef;
}
