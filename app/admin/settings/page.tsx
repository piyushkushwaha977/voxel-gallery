import { Suspense } from "react";
import { getAdminSettings } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { SettingsForm } from "@/components/admin/settings-form";

/** /admin/settings — how visitors reach the shop: WhatsApp, email and Instagram. */
export default function AdminSettingsPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Settings"
        title="Where messages go."
        lede="Every WhatsApp, email and Instagram button on the site uses these details. Visitors can see all three."
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the settings…</p>}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  return <SettingsForm contact={await getAdminSettings()} />;
}
