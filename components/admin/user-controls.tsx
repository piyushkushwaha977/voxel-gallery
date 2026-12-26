"use client";

import { useActionState } from "react";
import { setUserRole, syncUsers } from "@/app/admin/actions";
import { IDLE } from "@/lib/admin-form";
import type { Role } from "@/lib/roles";
import { FormStatus } from "./form-status";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/** Makes one user an admin or a client. Off for the last admin, with the reason. */
export function RoleForm({
  clerkId,
  role,
  lastAdmin,
}: {
  clerkId: string;
  role: Role;
  lastAdmin: boolean;
}) {
  const [state, run, pending] = useActionState(setUserRole, IDLE);
  const next: Role = role === "admin" ? "client" : "admin";

  return (
    <form action={run} className="grid justify-items-start gap-1">
      <input type="hidden" name="clerkId" value={clerkId} />
      <input type="hidden" name="role" value={next} />
      <button
        type="submit"
        className={cn(btn({ variant: "ghost", size: "sm" }))}
        disabled={pending || lastAdmin}
        title={lastAdmin ? "The last admin can't be made a client" : undefined}
      >
        {pending ? "Saving…" : next === "admin" ? "Make admin" : "Make client"}
      </button>
      {lastAdmin ? (
        <p className="text-mini text-ink-3">The last admin stays an admin.</p>
      ) : (
        <FormStatus state={state} />
      )}
    </form>
  );
}

/** Copies Clerk's users into the table, for anyone the webhook has not delivered. */
export function SyncUsers() {
  const [state, run, pending] = useActionState(syncUsers, IDLE);
  return (
    <form action={run} className="grid justify-items-start gap-1 sm:justify-items-end">
      <button type="submit" className={cn(btn({ variant: "ghost", size: "sm" }))} disabled={pending}>
        {pending ? "Syncing…" : "Sync from Clerk"}
      </button>
      <FormStatus state={state} />
    </form>
  );
}
