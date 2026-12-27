"use client";

import { createContext, useCallback, useContext } from "react";
import { waLink } from "@/lib/format";
import type { Contact } from "@/lib/settings-data";

const ContactContext = createContext<Contact | null>(null);

/**
 * The shop's WhatsApp number, email address and Instagram name for client components.
 * The admin edits them at /admin/settings; the root layout reads them from the cache
 * (lib/settings-data.ts) and hands them down here. Server components call getContact()
 * themselves.
 */
export function ContactProvider({
  contact,
  children,
}: {
  contact: Contact;
  children: React.ReactNode;
}) {
  return <ContactContext value={contact}>{children}</ContactContext>;
}

export function useContact(): Contact {
  const contact = useContext(ContactContext);
  if (!contact) throw new Error("useContact must be used inside ContactProvider (app/layout.tsx)");
  return contact;
}

/** Builds a wa.me link to the shop, carrying a pre-filled message. */
export function useWaLink(): (text: string) => string {
  const { whatsapp } = useContact();
  return useCallback((text: string) => waLink(whatsapp, text), [whatsapp]);
}
