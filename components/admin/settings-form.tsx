"use client";

import { startTransition, useActionState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { fieldError, IDLE } from "@/lib/admin-form";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { FormStatus } from "./form-status";
import { ERROR, HINT, INPUT, LABEL, PANEL } from "./styles";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * The shop's WhatsApp number. `whatsapp` is the saved one, and the test link always
 * opens that, never what is typed but not saved yet.
 *
 * Submitted through onSubmit, not the form's `action` prop, for the reason given in
 * product-form.tsx: React would wipe the input when the server sends back an error.
 */
export function SettingsForm({ whatsapp }: { whatsapp: string }) {
  const [state, run, pending] = useActionState(saveSettings, IDLE);
  const error = fieldError(state, "whatsapp");

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
      className={cn(PANEL, "max-w-measure-long")}
    >
      <div className="grid content-start gap-2">
        <label htmlFor="f-whatsapp" className={LABEL}>
          WhatsApp number
        </label>
        <input
          type="tel"
          id="f-whatsapp"
          name="whatsapp"
          autoComplete="off"
          defaultValue={`+${whatsapp}`}
          maxLength={30}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "f-whatsapp-error" : "f-whatsapp-hint"}
          className={cn(INPUT, "max-w-measure-short tabular-nums")}
        />
        {error ? (
          <p className={ERROR} id="f-whatsapp-error">
            {error}
          </p>
        ) : (
          <p className={HINT} id="f-whatsapp-hint">
            Start with the country code, e.g. +91 98765 43210.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btn()} disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <a
          className={cn(btn({ variant: "ghost" }))}
          href={waLink(whatsapp, "Testing the Voxel website's WhatsApp button.")}
          target="_blank"
          rel="noopener"
        >
          <Icon name="i-wa" />
          Test the saved number
        </a>
      </div>
      <FormStatus state={state} />
    </form>
  );
}
