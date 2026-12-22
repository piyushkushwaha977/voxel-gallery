import "server-only";
import { auth } from "@clerk/nextjs/server";
import { roleFromClaims, type Role } from "@/lib/roles";

/**
 * Who is asking, for Server Actions, Route Handlers and server components.
 *
 * proxy.ts already turns away anyone who may not open /admin or /wishlist, but a
 * Server Action is a public POST endpoint that can be called without going through
 * those pages, so every action asks again here. It is the same read of the session
 * token the proxy made: no database query, no call to Clerk.
 */
export type Viewer = { clerkId: string; role: Role };

/** Why an action refused: 401 signed out, 403 signed in but not allowed. */
export class AuthError extends Error {
  readonly status: 401 | 403;

  constructor(status: 401 | 403) {
    super(status === 401 ? "Sign in first." : "Only an admin can do that.");
    this.name = "AuthError";
    this.status = status;
  }
}

/** The signed-in user and their role, or null when signed out. */
export async function getViewer(): Promise<Viewer | null> {
  const { isAuthenticated, userId, sessionClaims } = await auth();
  if (!isAuthenticated || !userId) return null;
  return { clerkId: userId, role: roleFromClaims(sessionClaims) };
}

export async function requireUser(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) throw new AuthError(401);
  return viewer;
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireUser();
  if (viewer.role !== "admin") throw new AuthError(403);
  return viewer;
}
