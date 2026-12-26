"use client";

import { useState, useTransition } from "react";
import {
  deleteCategory,
  deleteShortcut,
  deleteTag,
  moveInList,
  saveShortcut,
  saveTerm,
} from "@/app/admin/categories/actions";
import { IDLE, type FormState } from "@/lib/admin-form";
import { budgetLabel, PRICE_CAPS, type PriceCap } from "@/lib/catalog";
import { slugify } from "@/lib/slug";
import { FormDialog } from "./form-dialog";
import { bind, Field } from "./field";
import { FormStatus } from "./form-status";
import { MoveButtons, useMoveFocus, type Direction } from "./move-buttons";
import { HINT, INPUT, PANEL, SELECT_WRAP } from "./styles";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/** A category or a tag, with how many pieces use it and whether customers see it. */
export type TermRow = {
  id: string;
  name: string;
  words: string[];
  pieces: number;
  shown: boolean;
};

/** A shortcut opens exactly one thing: a category, a tag, a budget, or the most liked. */
export type ShortcutRow = {
  id: string;
  label: string;
  categoryId: string | null;
  tagId: string | null;
  maxPrice: number | null;
  mostLiked: boolean;
  shown: boolean;
};

type ListName = "category" | "tag" | "shortcut";

const BADGE = "rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase";

const count = (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}`;

const FAILED: FormState = { status: "error", message: "Could not move it. Try again." };

/** One list: its heading, its "New" button, and rows that can be moved, edited and deleted. */
function ListPanel<T extends { id: string; shown: boolean }>({
  list,
  title,
  hint,
  empty,
  rows,
  nameOf,
  detail,
  create,
  actions,
}: {
  list: ListName;
  title: string;
  hint: string;
  empty: string;
  rows: T[];
  nameOf: (row: T) => string;
  detail: (row: T) => React.ReactNode;
  /** The dialog behind "New". `done` takes its result to the panel's status line. */
  create: (done: (result: FormState) => void) => React.ReactNode;
  /** A row's Edit and Delete. `afterDelete` moves the focus off the row that is gone. */
  actions: (row: T, done: (result: FormState) => void, afterDelete: () => void) => React.ReactNode;
}) {
  const [status, setStatus] = useState(IDLE);
  const [pending, startTransition] = useTransition();
  const { listRef, follow } = useMoveFocus(rows);
  const headingId = `${list}-list-title`;
  // a deleted row takes its button, and the focus, with it
  const focusHeading = () => document.getElementById(headingId)?.focus();

  const move = (id: string, direction: Direction) => {
    if (pending) return;
    follow(id, direction);
    startTransition(async () => {
      const result = await moveInList({ list, id, direction }).catch(() => FAILED);
      // in the same moment as the new order, see form-dialog.tsx
      startTransition(() => setStatus(result));
    });
  };

  return (
    <section className={PANEL} aria-labelledby={headingId}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <h2 tabIndex={-1} className="font-display text-title" id={headingId}>
            {title}
          </h2>
          <p className={cn(HINT, "max-w-measure-long")}>{hint}</p>
          <FormStatus state={status} className="min-h-5" />
        </div>
        {create(setStatus)}
      </div>
      {rows.length ? (
        <ul ref={listRef} className="m-0 grid list-none p-0" aria-busy={pending}>
          {rows.map((row, i) => (
            <li
              key={row.id}
              data-row={row.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-4 last:pb-0"
            >
              <div className="grid min-w-0 flex-1 basis-56 gap-1">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display text-title">{nameOf(row)}</span>
                  {row.shown ? null : <span className={BADGE}>Not in the shop</span>}
                </p>
                <p className="text-mini text-ink-3">{detail(row)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <MoveButtons
                  name={nameOf(row)}
                  canUp={i > 0}
                  canDown={i < rows.length - 1}
                  onMove={(d) => move(row.id, d)}
                />
                {actions(row, setStatus, focusHeading)}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed border-line-2 px-6 py-8 text-center text-ui text-ink-2">
          {empty}
        </p>
      )}
    </section>
  );
}

function NewButton({ children, ...props }: React.ComponentProps<"button">) {
  return (
    <button type="button" className={btn({ variant: "ghost", size: "sm" })} {...props}>
      {children}
      <Icon name="i-plus" />
    </button>
  );
}

function EditButton({ name, ...props }: { name: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={`Edit ${name}`}
      className={btn({ variant: "ghost", size: "sm" })}
      {...props}
    >
      Edit
    </button>
  );
}

function DeleteButton({ name, ...props }: { name: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={`Delete ${name}`}
      title="Delete"
      className={cn(btn({ variant: "ghost", size: "sm" }), "size-11 px-0 text-like disabled:opacity-40")}
      {...props}
    >
      <Icon name="i-trash" />
    </button>
  );
}

/* ---------- categories and tags ---------- */

const TERM_TEXT = {
  category: {
    title: "Categories",
    hint: "Every piece is in exactly one.",
    empty: "No categories yet. A piece needs one, so add the first.",
    query: "cat",
    example: "Everyday words customers might type, with commas between: light, glow. Each one finds this category.",
  },
  tag: {
    title: "Tags",
    hint: "A piece can have any number of them. They show on its card.",
    empty: "No tags yet.",
    query: "tag",
    example: "Everyday words customers might type, with commas between: present, birthday. Each one finds this tag.",
  },
} as const;

function TermFields({ list, term, state }: { list: "category" | "tag"; term?: TermRow; state: FormState }) {
  const [name, setName] = useState(term?.name ?? "");
  const text = TERM_TEXT[list];
  const address = `/explore?${text.query}=${term?.id ?? (slugify(name, 40) || "…")}`;
  return (
    <>
      <input type="hidden" name="list" value={list} />
      <input type="hidden" name="id" value={term?.id ?? ""} />
      <Field
        name="name"
        label="Name"
        state={state}
        hint={term ? `Its address stays ${address}, so links keep working.` : `Address: ${address}`}
      >
        <input
          type="text"
          {...bind("name", state)}
          value={name}
          maxLength={40}
          autoComplete="off"
          onChange={(e) => setName(e.currentTarget.value)}
          className={INPUT}
        />
      </Field>
      <Field name="words" label="Search words" state={state} hint={text.example}>
        <input
          type="text"
          {...bind("words", state)}
          defaultValue={term?.words.join(", ")}
          maxLength={600}
          autoComplete="off"
          className={INPUT}
        />
      </Field>
    </>
  );
}

/** "Shortcuts “Lights up” and “For my desk” go too": what a delete takes along. */
function shortcutsGone(shortcuts: ShortcutRow[]): string {
  if (!shortcuts.length) return "";
  const names = new Intl.ListFormat("en", { type: "conjunction" }).format(shortcuts.map((s) => `“${s.label}”`));
  return shortcuts.length === 1
    ? ` The shortcut ${names} opens it, so that is deleted too.`
    : ` The shortcuts ${names} open it, so they are deleted too.`;
}

/** The categories, or the tags: the same list twice, except for what a delete does. */
export function TermList({
  list,
  terms,
  shortcuts,
}: {
  list: "category" | "tag";
  terms: TermRow[];
  shortcuts: ShortcutRow[];
}) {
  const text = TERM_TEXT[list];
  const lastCategory = list === "category" && terms.length === 1;

  const consequence = (term: TermRow) => {
    const opened = shortcutsGone(
      shortcuts.filter((s) => (list === "category" ? s.categoryId : s.tagId) === term.id),
    );
    if (!term.pieces) return `No piece uses it.${opened}`;
    return list === "category"
      ? `It has ${count(term.pieces)}, hidden ones included. They move to the category you pick.${opened}`
      : `It comes off ${count(term.pieces)}, hidden ones included. The pieces themselves stay.${opened}`;
  };

  return (
    <ListPanel
      list={list}
      title={text.title}
      hint={lastCategory ? `${text.hint} The last one can't be deleted.` : text.hint}
      empty={text.empty}
      rows={terms}
      nameOf={(t) => t.name}
      detail={(t) => `${count(t.pieces)} · ${t.words.length ? `Search words: ${t.words.join(", ")}` : "No search words"}`}
      create={(done) => (
        <FormDialog
          trigger={<NewButton>{`New ${list}`}</NewButton>}
          title={`New ${list}`}
          lede="It goes to the end of the list. Customers see it once a visible piece uses it."
          submit={`Add ${list}`}
          action={saveTerm}
          onDone={done}
        >
          {(state) => <TermFields list={list} state={state} />}
        </FormDialog>
      )}
      actions={(term, done, afterDelete) => (
        <>
          <FormDialog
            trigger={<EditButton name={term.name} />}
            title={`Edit ${term.name}`}
            lede={`The new name shows everywhere the ${list} does.`}
            submit="Save changes"
            action={saveTerm}
            onDone={done}
          >
            {(state) => <TermFields list={list} term={term} state={state} />}
          </FormDialog>
          {lastCategory ? (
            <DeleteButton name={term.name} disabled title="The last category can't be deleted" />
          ) : (
            <FormDialog
              danger
              trigger={<DeleteButton name={term.name} />}
              title={`Delete ${term.name}?`}
              lede={`${consequence(term)} This can't be undone.`}
              submit={`Delete ${list}`}
              action={list === "category" ? deleteCategory : deleteTag}
              onDone={done}
              afterDone={afterDelete}
            >
              {(state) => (
                <>
                  <input type="hidden" name="id" value={term.id} />
                  {list === "category" && term.pieces > 0 ? (
                    <Field name="moveTo" label={`Move ${count(term.pieces)} to`} state={state}>
                      <span className={SELECT_WRAP}>
                        <select
                          {...bind("moveTo", state)}
                          defaultValue=""
                          className={cn(INPUT, "cursor-pointer pr-10")}
                        >
                          <option value="" disabled>
                            Pick a category
                          </option>
                          {terms
                            .filter((t) => t.id !== term.id)
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                        </select>
                      </span>
                    </Field>
                  ) : null}
                </>
              )}
            </FormDialog>
          )}
        </>
      )}
    />
  );
}

/* ---------- shortcuts ---------- */

type Named = { id: string; name: string };

/** What a shortcut opens, the way the form's one select says it. */
function opensValue(s: ShortcutRow): string {
  if (s.categoryId) return `cat:${s.categoryId}`;
  if (s.tagId) return `tag:${s.tagId}`;
  return s.maxPrice ? `max:${s.maxPrice}` : "liked";
}

function ShortcutFields({
  shortcut,
  categories,
  tags,
  state,
}: {
  shortcut?: ShortcutRow;
  categories: Named[];
  tags: Named[];
  state: FormState;
}) {
  return (
    <>
      <input type="hidden" name="id" value={shortcut?.id ?? ""} />
      <Field name="label" label="Text" state={state} hint="A few plain words, e.g. A gift">
        <input
          type="text"
          {...bind("label", state)}
          defaultValue={shortcut?.label}
          maxLength={30}
          autoComplete="off"
          className={INPUT}
        />
      </Field>
      <Field name="opens" label="Opens" state={state}>
        <span className={SELECT_WRAP}>
          <select
            {...bind("opens", state)}
            defaultValue={shortcut ? opensValue(shortcut) : ""}
            className={cn(INPUT, "cursor-pointer pr-10")}
          >
            <option value="" disabled>
              Pick what it opens
            </option>
            <optgroup label="Category">
              {categories.map((c) => (
                <option key={c.id} value={`cat:${c.id}`}>
                  {c.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Tag">
              {tags.map((t) => (
                <option key={t.id} value={`tag:${t.id}`}>
                  {t.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Budget">
              {PRICE_CAPS.map((cap) => (
                <option key={cap} value={`max:${cap}`}>
                  {budgetLabel(cap)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Order">
              <option value="liked">Most liked first</option>
            </optgroup>
          </select>
        </span>
      </Field>
    </>
  );
}

export function ShortcutList({
  shortcuts,
  categories,
  tags,
}: {
  shortcuts: ShortcutRow[];
  categories: Named[];
  tags: Named[];
}) {
  const opens = (s: ShortcutRow) => {
    if (s.categoryId) return `Opens the category ${categories.find((c) => c.id === s.categoryId)?.name}`;
    if (s.tagId) return `Opens the tag ${tags.find((t) => t.id === s.tagId)?.name}`;
    return s.maxPrice
      ? `Opens pieces ${budgetLabel(s.maxPrice as PriceCap).toLowerCase()}`
      : "Opens every piece, most liked first";
  };

  return (
    <ListPanel
      list="shortcut"
      title="Shortcuts"
      hint="The “Not sure? Start here” buttons in the search box, and on Explore on a phone or when nothing matches."
      empty="No shortcuts yet. Search and Explore leave that row out."
      rows={shortcuts}
      nameOf={(s) => s.label}
      detail={opens}
      create={(done) => (
        <FormDialog
          trigger={<NewButton>New shortcut</NewButton>}
          title="New shortcut"
          lede="It goes to the end of the row."
          submit="Add shortcut"
          action={saveShortcut}
          onDone={done}
        >
          {(state) => <ShortcutFields categories={categories} tags={tags} state={state} />}
        </FormDialog>
      )}
      actions={(shortcut, done, afterDelete) => (
        <>
          <FormDialog
            trigger={<EditButton name={shortcut.label} />}
            title={`Edit ${shortcut.label}`}
            submit="Save changes"
            action={saveShortcut}
            onDone={done}
          >
            {(state) => (
              <ShortcutFields shortcut={shortcut} categories={categories} tags={tags} state={state} />
            )}
          </FormDialog>
          <FormDialog
            danger
            trigger={<DeleteButton name={shortcut.label} />}
            title={`Delete ${shortcut.label}?`}
            lede="Only the button goes: no piece, category or tag changes."
            submit="Delete shortcut"
            action={deleteShortcut}
            onDone={done}
            afterDone={afterDelete}
          >
            {() => <input type="hidden" name="id" value={shortcut.id} />}
          </FormDialog>
        </>
      )}
    />
  );
}
