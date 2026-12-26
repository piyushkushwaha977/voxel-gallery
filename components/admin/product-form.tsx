"use client";

import { startTransition, useActionState, useState } from "react";
import { createProduct, updateProduct } from "@/app/admin/actions";
import { fieldError, IDLE, type FormState } from "@/lib/admin-form";
import { CATS, TAGS, type Box, type CategoryId, type TagId } from "@/lib/products";
import { MediaField, type PhotoValue, type VideoValue } from "./media-field";
import { PhotoField } from "./photo-field";
import { FormStatus } from "./form-status";
import {
  CHIP_INPUT,
  CHIP_LABEL,
  ERROR,
  HINT,
  INPUT,
  LABEL,
  PANEL,
  SELECT_WRAP,
  TEXTAREA,
} from "./styles";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export type ProductFormValues = {
  slug: string;
  title: string;
  category: CategoryId;
  kind: string;
  price: number | "";
  tags: TagId[];
  blurb: string;
  description: string;
  alt: string;
  img: string | null;
  imageId: string | null;
  bg: string;
  accent: string;
  box: Box;
  heightMm: number | "";
  base: string;
  material: string;
  layerMm: number | "";
  printMins: number | "";
  used: string;
  finish: string;
  lead: string;
  photos: PhotoValue[];
  video: VideoValue | null;
  hidden: boolean;
};

/** A new piece's starting values: a dark vitrine and a generous centred box. */
export const NEW_PRODUCT: ProductFormValues = {
  slug: "",
  title: "",
  category: "figures",
  kind: "",
  price: "",
  tags: [],
  blurb: "",
  description: "",
  alt: "",
  img: null,
  imageId: null,
  bg: "#080b10",
  accent: "#c9a86a",
  box: { top: 8, bottom: 92, left: 15, right: 85 },
  heightMm: "",
  base: "",
  material: "",
  layerMm: "",
  printMins: "",
  used: "",
  finish: "",
  lead: "",
  photos: [],
  video: null,
  hidden: false,
};

/** "Fire-Breath Dragon Lamp" → "fire-breath-dragon-lamp". */
function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const CATEGORY_OPTIONS = CATS.filter((c) => c.id !== "all") as { id: CategoryId; label: string }[];

function Field({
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
        <p className={HINT}>{hint}</p>
      ) : null}
    </div>
  );
}

/** The props an input needs to tie it to its Field: id, name and the error state. */
function bind(name: string, state: FormState) {
  const error = fieldError(state, name);
  return {
    id: `f-${name}`,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `f-${name}-error` : undefined,
  } as const;
}

/**
 * Creates a piece, or edits one. Every column the shop shows is here; the slug is
 * made from the title for a new piece (editable until it is saved) and fixed after.
 *
 * Submitted through onSubmit rather than the form's `action` prop on purpose: React
 * resets a form after an `action` finishes, which would wipe what was typed whenever
 * the server sends the form back with errors.
 */
export function ProductForm({
  mode,
  initial,
  heroPosition = null,
}: {
  mode: "create" | "edit";
  initial: ProductFormValues;
  /** Its place on the hero, if it has one: such a piece cannot be hidden. */
  heroPosition?: number | null;
}) {
  const [state, run, pending] = useActionState(
    mode === "create" ? createProduct : updateProduct,
    IDLE,
  );
  const [slug, setSlug] = useState(initial.slug);
  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [hidden, setHidden] = useState(initial.hidden);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className="grid items-start gap-6 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:gap-8"
    >
      <section className={cn(PANEL, "wide:sticky wide:top-8")} aria-labelledby="photo-title">
        <h2 className="font-display text-title" id="photo-title">
          Photo
        </h2>
        <PhotoField
          shape="square"
          img={initial.img}
          imageId={initial.imageId}
          box={initial.box}
          bg={initial.bg}
          alt={initial.alt}
          errors={{
            imageId: fieldError(state, "imageId"),
            box: fieldError(state, "boxBottom") ?? fieldError(state, "boxRight"),
            bg: fieldError(state, "bg"),
          }}
        />
        <Field name="accent" label="Accent, the piece's own colour" state={state} hint="It tints light and rules on the card, never text.">
          <input
            type="color"
            {...bind("accent", state)}
            defaultValue={initial.accent}
            className="size-11 cursor-pointer rounded-md border border-line-2 bg-surface p-1 transition-[border-color] hover:border-ink"
          />
        </Field>
      </section>

      <div className="grid gap-6">
        <section className={PANEL} aria-labelledby="card-title">
          <h2 className="font-display text-title" id="card-title">
            On the shelf
          </h2>
          <Field name="title" label="Title" state={state}>
            <input
              type="text"
              {...bind("title", state)}
              defaultValue={initial.title}
              maxLength={80}
              onChange={(e) => {
                if (!slugEdited) setSlug(slugify(e.currentTarget.value));
              }}
              className={INPUT}
            />
          </Field>
          <Field
            name="slug"
            label="Address"
            state={state}
            hint={mode === "edit" ? "Fixed: links to this piece keep working." : `/products/${slug || "…"}`}
          >
            <input
              type="text"
              {...bind("slug", state)}
              value={slug}
              readOnly={mode === "edit"}
              maxLength={80}
              spellCheck={false}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.currentTarget.value);
              }}
              className={cn(INPUT, "font-mono tracking-mini read-only:bg-bg-2 read-only:text-ink-2")}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="category" label="Category" state={state}>
              <span className={SELECT_WRAP}>
                <select {...bind("category", state)} defaultValue={initial.category} className={cn(INPUT, "cursor-pointer pr-10")}>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </span>
            </Field>
            <Field name="kind" label="Kind, on the card" state={state} hint="e.g. Action figure">
              <input type="text" {...bind("kind", state)} defaultValue={initial.kind} maxLength={40} className={INPUT} />
            </Field>
          </div>
          <Field name="price" label="Price, whole rupees" state={state}>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              {...bind("price", state)}
              defaultValue={initial.price}
              className={cn(INPUT, "max-w-48 tabular-nums")}
            />
          </Field>
          <fieldset className="grid gap-2">
            <legend className={cn(LABEL, "mb-2")}>Tags</legend>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <span key={t.id} className="contents">
                  <input
                    type="checkbox"
                    name="tags"
                    value={t.id}
                    id={`tag-${t.id}`}
                    defaultChecked={initial.tags.includes(t.id)}
                    className={CHIP_INPUT}
                  />
                  <label htmlFor={`tag-${t.id}`} className={CHIP_LABEL}>
                    {t.label}
                  </label>
                </span>
              ))}
            </div>
          </fieldset>
          <Field name="blurb" label="Card line" state={state} hint="One short line under the title.">
            <input type="text" {...bind("blurb", state)} defaultValue={initial.blurb} maxLength={160} className={INPUT} />
          </Field>
          <Field name="description" label="Description" state={state} hint="The paragraph in the sheet and on the product page.">
            <textarea {...bind("description", state)} defaultValue={initial.description} maxLength={1500} rows={5} className={TEXTAREA} />
          </Field>
          <Field name="alt" label="Photo description, for screen readers" state={state} hint="What the photo shows, not the product's name.">
            <input type="text" {...bind("alt", state)} defaultValue={initial.alt} maxLength={200} className={INPUT} />
          </Field>
        </section>

        <section className={PANEL} aria-labelledby="media-title">
          <div className="grid gap-2">
            <h2 className="font-display text-title" id="media-title">
              More photos and video
            </h2>
            <p className={HINT}>Shown on the product&apos;s own page. Changes go live when you save.</p>
          </div>
          <MediaField
            photos={initial.photos}
            video={initial.video}
            errors={{ photos: fieldError(state, "photos"), video: fieldError(state, "video") }}
          />
        </section>

        <section className={PANEL} aria-labelledby="specs-title">
          <h2 className="font-display text-title" id="specs-title">
            Specs
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="heightMm" label="Height, mm" state={state}>
              <input type="number" inputMode="numeric" min={1} step={1} {...bind("heightMm", state)} defaultValue={initial.heightMm} className={cn(INPUT, "tabular-nums")} />
            </Field>
            <Field name="layerMm" label="Layer height, mm" state={state}>
              <input type="number" inputMode="decimal" min={0.01} max={1} step={0.01} {...bind("layerMm", state)} defaultValue={initial.layerMm} className={cn(INPUT, "tabular-nums")} />
            </Field>
            <Field name="printMins" label="Print time, minutes" state={state}>
              <input type="number" inputMode="numeric" min={1} step={1} {...bind("printMins", state)} defaultValue={initial.printMins} className={cn(INPUT, "tabular-nums")} />
            </Field>
            <Field name="material" label="Material" state={state} hint="e.g. Resin">
              <input type="text" {...bind("material", state)} defaultValue={initial.material} maxLength={60} className={INPUT} />
            </Field>
            <Field name="base" label="Base" state={state} hint="e.g. Ø 80 mm round base">
              <input type="text" {...bind("base", state)} defaultValue={initial.base} maxLength={60} className={INPUT} />
            </Field>
            <Field name="used" label="Material used" state={state} hint="e.g. 210 ml resin">
              <input type="text" {...bind("used", state)} defaultValue={initial.used} maxLength={60} className={INPUT} />
            </Field>
            <Field name="finish" label="Finish" state={state} hint="e.g. Hand-painted, satin varnish">
              <input type="text" {...bind("finish", state)} defaultValue={initial.finish} maxLength={80} className={INPUT} />
            </Field>
            <Field name="lead" label="Lead time" state={state} hint="e.g. 10 to 14 days">
              <input type="text" {...bind("lead", state)} defaultValue={initial.lead} maxLength={40} className={INPUT} />
            </Field>
          </div>
        </section>

        <section className={cn(PANEL, "gap-2")} aria-labelledby="visible-title">
          <h2 className="font-display text-title" id="visible-title">
            Visibility
          </h2>
          <input type="hidden" name="hidden" value={String(hidden)} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-ui has-disabled:cursor-not-allowed has-disabled:text-ink-3">
            <input
              type="checkbox"
              role="switch"
              checked={!hidden}
              disabled={heroPosition !== null}
              aria-describedby="visible-hint"
              onChange={(e) => setHidden(!e.currentTarget.checked)}
              className="size-5 cursor-[inherit] accent-mat"
            />
            Show in the shop
          </label>
          <p className={HINT} id="visible-hint">
            {heroPosition !== null
              ? `This piece is hero slide ${heroPosition}, so it always shows.`
              : hidden
                ? "Hidden: customers can't find it anywhere, not even by its address. Its likes are kept."
                : "Customers see it on the shelf, in Explore and in search."}
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className={btn()} disabled={pending}>
            {pending ? "Saving…" : mode === "edit" ? "Save changes" : hidden ? "Add it, hidden" : "Add to the shelf"}
          </button>
          <FormStatus state={state} />
        </div>
      </div>
    </form>
  );
}
