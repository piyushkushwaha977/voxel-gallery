"use client";

import { startTransition, useActionState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { IDLE } from "@/lib/admin-form";
import { instagramUrl, waLink } from "@/lib/format";
import type { Contact } from "@/lib/settings-data";
import { Icon } from "@/components/icons";
import { bind, Field } from "./field";
import { FormStatus } from "./form-status";
import { INPUT, PANEL } from "./styles";
import { useUnsavedChanges } from "./unsaved-guard";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * The shop's contact details. `contact` holds the saved ones, and the test links always
 * open those, never what is typed but not saved yet. Each input is keyed by its saved
 * value, so after a save it shows what was stored: the name, not the link pasted.
 *
 * Submitted through onSubmit, not the form's `action` prop, for the reason given in
 * product-form.tsx: React would wipe the inputs when the server sends back an error.
 */
export function SettingsForm({ contact }: { contact: Contact }) {
  const [state, run, pending] = useActionState(saveSettings, IDLE);
  const formRef = useUnsavedChanges(state);
  const { whatsapp, email, instagram } = contact;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className={cn(PANEL, "max-w-measure-long")}
    >
      <Field
        name="whatsapp"
        label="WhatsApp number"
        state={state}
        hint="Start with the country code, e.g. +91 98765 43210."
      >
        <input
          key={whatsapp}
          type="tel"
          {...bind("whatsapp", state, true)}
          autoComplete="off"
          defaultValue={`+${whatsapp}`}
          maxLength={30}
          className={cn(INPUT, "max-w-measure-short tabular-nums")}
        />
      </Field>
      <Field
        name="email"
        label="Email address"
        state={state}
        hint="Visitors can copy it or write to it."
      >
        <input
          key={email}
          type="email"
          {...bind("email", state, true)}
          autoComplete="off"
          defaultValue={email}
          maxLength={254}
          className={cn(INPUT, "max-w-measure-short")}
        />
      </Field>
      <Field
        name="instagram"
        label="Instagram"
        state={state}
        hint="Your name there, e.g. voxelco.3d, or the link to your profile."
      >
        <input
          key={instagram}
          type="text"
          {...bind("instagram", state, true)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={instagram}
          maxLength={300}
          className={cn(INPUT, "max-w-measure-short")}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btn()} disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <a
          className={btn({ variant: "ghost" })}
          href={waLink(whatsapp, "Testing the Voxel website's WhatsApp button.")}
          target="_blank"
          rel="noopener"
        >
          <Icon name="i-wa" />
          Test the saved number
        </a>
        <a
          className={btn({ variant: "ghost" })}
          href={instagramUrl(instagram)}
          target="_blank"
          rel="noopener"
        >
          <Icon name="i-ig" />
          Open the saved profile
        </a>
      </div>
      <FormStatus state={state} />
    </form>
  );
}
