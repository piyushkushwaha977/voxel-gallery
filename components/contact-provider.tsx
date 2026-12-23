"use client";

import { createContext, useCallback, useContext } from "react";
import { waLink } from "@/lib/format";

const WhatsappContext = createContext<string | null>(null);

/**
 * The shop's WhatsApp number for client components. The admin edits it at
 * /admin/settings; the root layout reads it from the cache (lib/settings-data.ts) and
 * hands it down here. Server components call getWhatsappNumber() themselves.
 */
export function ContactProvider({
  whatsapp,
  children,
}: {
  whatsapp: string;
  children: React.ReactNode;
}) {
  return <WhatsappContext value={whatsapp}>{children}</WhatsappContext>;
}

/** Builds a wa.me link to the shop, carrying a pre-filled message. */
export function useWaLink(): (text: string) => string {
  const number = useContext(WhatsappContext);
  if (!number) throw new Error("useWaLink must be used inside ContactProvider (app/layout.tsx)");
  return useCallback((text: string) => waLink(number, text), [number]);
}
