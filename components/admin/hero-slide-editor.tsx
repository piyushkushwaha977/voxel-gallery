"use client";

import { startTransition, useActionState } from "react";
import { replaceHeroPhoto } from "@/app/admin/actions";
import { fieldError, IDLE } from "@/lib/admin-form";
import type { Box } from "@/lib/products";
import { PhotoField } from "./photo-field";
import { FormStatus } from "./form-status";
import { PANEL } from "./styles";
import { AdminLink, useUnsavedChanges } from "./unsaved-guard";
import { btn } from "@/lib/button";

export type HeroSlideValues = {
  position: number;
  img: string | null;
  imageId: string | null;
  bg: string;
  box: Box;
  product: { slug: string; no: string; title: string };
};

/**
 * One hero slide. Its photo is the only thing that changes: replace it, place the
 * piece's box on the 4:3 crop, set the backdrop. The title, price and specs on the
 * slide come from its product, edited on the product's own page.
 */
export function HeroSlideEditor({ slide }: { slide: HeroSlideValues }) {
  const [state, run, pending] = useActionState(replaceHeroPhoto, IDLE);
  const formRef = useUnsavedChanges(state);
  const headingId = `slide-${slide.position}`;

  return (
    <form
      ref={formRef}
      noValidate
      aria-labelledby={headingId}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className={PANEL}
    >
      <input type="hidden" name="position" value={slide.position} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-title" id={headingId}>
          Slide {slide.position} · {slide.product.title}
        </h2>
        <AdminLink
          href={`/admin/products/${slide.product.slug}`}
          className="inline-flex min-h-11 items-center font-mono text-micro text-ink-3 uppercase no-underline transition-colors hover:text-ink"
        >
          No. {slide.product.no} · edit the piece
        </AdminLink>
      </div>
      {/* keyed by the saved photo, so a save starts the field fresh from it */}
      <PhotoField
        key={slide.imageId ?? slide.img ?? "none"}
        shape="wide"
        img={slide.img}
        imageId={slide.imageId}
        box={slide.box}
        bg={slide.bg}
        alt={slide.product.title}
        errors={{
          imageId: fieldError(state, "imageId"),
          box: fieldError(state, "boxBottom") ?? fieldError(state, "boxRight"),
          bg: fieldError(state, "bg"),
        }}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={btn({ size: "sm" })} disabled={pending}>
          {pending ? "Saving…" : "Save this slide"}
        </button>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
