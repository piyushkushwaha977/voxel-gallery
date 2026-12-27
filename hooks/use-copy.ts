"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useContact } from "@/components/contact-provider";

/**
 * Copies text, and when the clipboard is blocked selects the on-page address instead
 * so the visitor can press Ctrl+C themselves. `fallbackEl` is the element holding the
 * visible text, which is what gets selected.
 */
export function useCopy() {
  const { email } = useContact();
  return useCallback(
    async (text: string, fallbackEl?: HTMLElement | null, okMessage?: string) => {
      const selectInstead = () => {
        if (fallbackEl) {
          const range = document.createRange();
          range.selectNodeContents(fallbackEl);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
          toast("Address selected. Press Ctrl+C or Cmd+C to copy it.", {
            duration: 3200,
          });
        } else {
          toast(`Email: ${email}`, { duration: 4000 });
        }
      };

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          toast(okMessage ?? "Email address copied");
        } else {
          selectInstead();
        }
      } catch {
        selectInstead();
      }
    },
    [email],
  );
}
