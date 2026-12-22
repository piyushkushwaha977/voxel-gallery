import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { roleFromClaims } from "@/lib/roles";

/*
 * Clerk on every request, plus the role gate for the two areas that need one.
 *
 * The gate reads only the session token Clerk has already verified: the role rides in
 * it as the `metadata` claim (see lib/roles.ts). That keeps the proxy cheap even
 * though it runs on every request and prefetch: no database query, no call to Clerk.
 *
 * It is the first check, not the only one. Every Server Action and Route Handler
 * still checks for itself (lib/auth.ts), because an action can be called without
 * loading any page under /admin.
 *
 * Plain pathname tests rather than createRouteMatcher, which @clerk/nextjs 7
 * deprecates.
 */
const ADMIN_AREA = /^\/admin(?:\/|$)/;
const SIGNED_IN_AREA = /^\/wishlist(?:\/|$)/;

export default clerkMiddleware(async (auth, req) => {
  const { pathname } = req.nextUrl;
  const isAdminArea = ADMIN_AREA.test(pathname);
  if (!isAdminArea && !SIGNED_IN_AREA.test(pathname)) return;

  const { isAuthenticated, sessionClaims, redirectToSignIn } = await auth();
  if (!isAuthenticated) return redirectToSignIn({ returnBackUrl: req.url });

  if (isAdminArea && roleFromClaims(sessionClaims) !== "admin") {
    // To anyone but an admin, the panel does not exist: the site's ordinary 404.
    return NextResponse.rewrite(new URL("/404", req.url));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
