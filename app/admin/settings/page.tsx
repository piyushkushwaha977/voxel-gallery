import { Suspense } from "react";
import { getAdminSettings } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { SettingsForm } from "@/components/admin/settings-form";

/** /admin/settings — the shop's own details: for now, the WhatsApp number. */
export default function AdminSettingsPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Settings"
        title="Where messages go."
        lede="Every WhatsApp button on the site opens a chat with this number. Visitors can see it."
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the settings…</p>}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const { whatsapp } = await getAdminSettings();
  return <SettingsForm whatsapp={whatsapp} />;
}
