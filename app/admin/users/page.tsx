import { Suspense } from "react";
import { listAdminUsers } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { RoleForm, SyncUsers } from "@/components/admin/user-controls";

const JOINED = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

/**
 * /admin/users — everyone with an account, and their role. Clerk is the authority on
 * roles; this list is the database's copy, kept in step by Clerk's webhook (and the
 * Sync button, for anyone it missed).
 */
export default function AdminUsersPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Users"
        title="Who can do what."
        lede="Clients can like pieces and keep a wishlist. Admins can also open this panel. A role change reaches the person's session within about a minute."
        action={<SyncUsers />}
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the users…</p>}>
        <UserList />
      </Suspense>
    </>
  );
}

async function UserList() {
  const { users, viewerClerkId } = await listAdminUsers();
  const admins = users.filter((u) => u.role === "admin").length;

  if (!users.length) {
    return (
      <p className="rounded-md border border-dashed border-line-2 px-6 py-10 text-center text-ui text-ink-2">
        No one is in the list yet. Sync from Clerk to copy everyone who has signed up.
      </p>
    );
  }

  return (
    <ul className="m-0 grid list-none gap-3 p-0">
      {users.map((u) => (
        <li
          key={u.clerkId}
          className="grid items-center gap-x-6 gap-y-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
        >
          <div className="grid min-w-0 gap-1">
            <p className="truncate text-ui text-ink">
              {u.name ?? u.email}
              {u.clerkId === viewerClerkId ? <span className="text-ink-3"> · you</span> : null}
            </p>
            <p className="truncate font-mono text-mini tracking-mini text-ink-3">
              {u.name ? `${u.email} · ` : ""}joined {JOINED.format(u.createdAt)}
            </p>
          </div>
          <span className="justify-self-start rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase">
            {u.role}
          </span>
          <RoleForm clerkId={u.clerkId} role={u.role} lastAdmin={u.role === "admin" && admins <= 1} />
        </li>
      ))}
    </ul>
  );
}
