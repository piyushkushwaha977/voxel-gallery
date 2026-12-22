import "server-only";
import { clerkClient, type User as ClerkUser, type UserJSON } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { roleFromMetadata, type Role } from "@/lib/roles";

/**
 * The database's copy of Clerk's users (the `User` table). Clerk stays the authority:
 * nothing here is read to decide what someone may do. The copy exists so a like can
 * point at a user, and so the admin can list users.
 *
 * Writes come from three places, none of them a page request:
 *   - the Clerk webhook (app/api/webhooks/clerk), on user.created/updated/deleted;
 *   - a user's first like, when it beats the webhook (createUserFromClerk);
 *   - the admin's "Sync from Clerk" button (syncAllUsers).
 */
export type UserFields = {
  clerkId: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  role: Role;
};

function fullName(first: string | null, last: string | null): string | null {
  return [first, last].filter(Boolean).join(" ") || null;
}

/** A webhook's user payload (snake_case JSON). */
export function fieldsFromWebhook(user: UserJSON): UserFields {
  const primary =
    user.email_addresses.find((e) => e.id === user.primary_email_address_id) ??
    user.email_addresses[0];
  return {
    clerkId: user.id,
    // Sign-up requires an email on this instance, so the fallback is never expected.
    email: primary?.email_address ?? "",
    name: fullName(user.first_name, user.last_name),
    imageUrl: user.image_url || null,
    role: roleFromMetadata(user.public_metadata),
  };
}

/** A user from Clerk's Backend API (camelCase). */
export function fieldsFromClerk(user: ClerkUser): UserFields {
  return {
    clerkId: user.id,
    email: user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? "",
    name: fullName(user.firstName, user.lastName),
    imageUrl: user.imageUrl || null,
    role: roleFromMetadata(user.publicMetadata),
  };
}

/** Creates or refreshes a user's row; safe to repeat, so a retried webhook is harmless. */
export async function upsertUser(fields: UserFields): Promise<{ id: string }> {
  const { clerkId, ...rest } = fields;
  return db.user.upsert({
    where: { clerkId },
    create: fields,
    update: rest,
    select: { id: true },
  });
}

/** Removes a user's row, and with it their likes. A row already gone is fine. */
export async function deleteUserByClerkId(clerkId: string): Promise<void> {
  await db.user.deleteMany({ where: { clerkId } });
}

/** For a write that found no row yet: copy the user from Clerk now instead of waiting. */
export async function createUserFromClerk(clerkId: string): Promise<{ id: string }> {
  const client = await clerkClient();
  return upsertUser(fieldsFromClerk(await client.users.getUser(clerkId)));
}

/**
 * Copies every Clerk user into the table and drops rows for users Clerk no longer has.
 * For users who signed up before the webhook existed, or events lost while it was down.
 */
export async function syncAllUsers(): Promise<{ synced: number; removed: number }> {
  const client = await clerkClient();
  const seen: string[] = [];
  const PAGE = 100;
  for (let offset = 0; ; offset += PAGE) {
    const page = await client.users.getUserList({ limit: PAGE, offset });
    for (const user of page.data) {
      await upsertUser(fieldsFromClerk(user));
      seen.push(user.id);
    }
    if (page.data.length < PAGE) break;
  }
  const { count } = await db.user.deleteMany({ where: { clerkId: { notIn: seen } } });
  return { synced: seen.length, removed: count };
}
