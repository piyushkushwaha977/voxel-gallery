import { z } from "zod";

/**
 * A user's role. Clerk is the authority: it lives in the user's publicMetadata, and
 * the session token carries it as the `metadata` claim (Clerk Dashboard → Sessions →
 * Customize session token: `{ "metadata": "{{user.public_metadata}}" }`). Reading it
 * from the token costs no database query and no call to Clerk.
 *
 * Plain functions with no `server-only`, so proxy.ts and the header can share them.
 */
export const ROLES = ["client", "admin"] as const;
export type Role = (typeof ROLES)[number];

const MetadataSchema = z.object({ role: z.enum(ROLES) });

/** The role in a metadata object; anything missing or unknown is a client. */
export function roleFromMetadata(metadata: unknown): Role {
  const parsed = MetadataSchema.safeParse(metadata);
  return parsed.success ? parsed.data.role : "client";
}

/** The role in a session token's claims, as `auth()` or `useAuth()` return them. */
export function roleFromClaims(claims: CustomJwtSessionClaims | null | undefined): Role {
  return roleFromMetadata(claims?.metadata);
}
