"use client";

import { useState } from "react";
import { GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-micro text-ink-3 uppercase";
const FIELD =
  "min-h-13 w-full min-w-0 appearance-none rounded-md border border-line-2 bg-bg px-4 text-body text-ink transition-[border-color] placeholder:text-ink-3 hover:border-ink focus:border-ink";

/**
 * The sign-in form. The site has no backend yet, so submitting sends nothing: it
 * says so, and points to WhatsApp, where every order is taken today. Wire a real
 * auth call into onSubmit when accounts exist.
 */
export function LoginForm() {
  const [tried, setTried] = useState(false);
  const [show, setShow] = useState(false);

  return (
    <form
      className="mt-8 grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
      }}
    >
      <div className="grid gap-2">
        <label htmlFor="login-email" className={LABEL}>
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          className={FIELD}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="login-password" className={LABEL}>
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={show ? "text" : "password"}
            required
            autoComplete="current-password"
            className={cn(FIELD, "pr-20")}
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((v) => !v)}
            className="absolute top-1 right-1 min-h-11 cursor-pointer rounded-md border-0 bg-transparent px-3 font-mono text-micro text-ink-2 uppercase transition-[background-color,color,transform] hover:bg-bg-2 hover:text-ink active:translate-y-px"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <button type="submit" className={cn(btn(), "w-full")}>
        Log in
      </button>
      {/* Always in the page, so a screen reader hears it when it fills. */}
      <div role="status">
        {tried && (
          <p className="rounded-md border border-line bg-bg-2 p-4 text-mini text-ink-2">
            Accounts aren&apos;t switched on yet, so nothing was sent. You can still order
            any piece{" "}
            <a
              href={waLink(GENERAL_MSG)}
              target="_blank"
              rel="noopener"
              className="font-medium text-ink underline-offset-3 hover:text-mat-ink"
            >
              on WhatsApp
            </a>
            .
          </p>
        )}
      </div>
    </form>
  );
}
