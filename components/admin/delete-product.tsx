"use client";

import { useActionState } from "react";
import { deleteProduct } from "@/app/admin/actions";
import { IDLE } from "@/lib/admin-form";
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
import { PANEL } from "./styles";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

const DANGER = cn(btn({ variant: "ghost", size: "sm" }), "border-like text-like hover:border-like");

/**
 * Deleting a piece, behind a confirmation. One of the hero's six can't be deleted:
 * the button is off with the reason, and the action refuses it too.
 */
export function DeleteProduct({
  slug,
  title,
  heroPosition,
}: {
  slug: string;
  title: string;
  heroPosition: number | null;
}) {
  const [state, run, pending] = useActionState(deleteProduct, IDLE);

  return (
    <section className={PANEL} aria-labelledby="delete-title">
      <h2 className="font-display text-title" id="delete-title">
        Delete
      </h2>
      {heroPosition ? (
        <>
          <p className="text-ui text-ink-2">
            This piece is hero slide {heroPosition}. The hero always shows its six pieces,
            so it can&apos;t be deleted.
          </p>
          <button type="button" className={cn(DANGER, "justify-self-start")} disabled>
            Delete this piece
          </button>
        </>
      ) : (
        <Dialog>
          <p className="text-ui text-ink-2">
            It leaves the shelf, explore and search at once, and its likes go with it.
          </p>
          <DialogTrigger asChild>
            <button type="button" className={cn(DANGER, "justify-self-start")}>
              Delete this piece
            </button>
          </DialogTrigger>
          <DialogContent className="gap-5 p-card sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-title">Delete {title}?</DialogTitle>
              <DialogDescription className="text-ui text-ink-2">
                It leaves the shop, its likes are removed from every wishlist, and its
                uploaded photos and video are deleted from Cloudinary. This can&apos;t be undone.
              </DialogDescription>
            </DialogHeader>
            <form action={run} className="grid gap-4">
              <input type="hidden" name="slug" value={slug} />
              <DialogFooter className="gap-3">
                <DialogClose asChild>
                  <button type="button" className={cn(btn({ variant: "ghost", size: "sm" }))}>
                    Keep it
                  </button>
                </DialogClose>
                <button type="submit" className={DANGER} disabled={pending}>
                  {pending ? "Deleting…" : "Delete for good"}
                </button>
              </DialogFooter>
              <FormStatus state={state} />
            </form>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
