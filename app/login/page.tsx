import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { PageShell } from "@/components/layout/page-shell";
import { ENTER, enterStep } from "@/lib/motion";

export const metadata: Metadata = {
  title: "Log in · Voxel",
  description: "Log in to your Voxel account.",
};

/**
 * /login — the header's Log in link, and Clerk's sign-in URL
 * (NEXT_PUBLIC_CLERK_SIGN_IN_URL). Hash routing keeps its steps (second factor, SSO
 * callback) in the fragment, so this stays a plain static route: a catch-all would
 * leave the header's usePathname() unknown at build time, which Cache Components
 * refuses outside Suspense.
 */
export default function LoginPage() {
  return (
    <PageShell>
      <section className="py-section" aria-label="Log in">
        <div className="wrap flex flex-col items-center">
          <div className={`min-h-120 ${ENTER}`} style={enterStep(0)}>
            <Suspense>
              <SignIn routing="hash" />
            </Suspense>
          </div>
          <p
            className={`mt-6 max-w-md text-center text-mini text-ink-3 ${ENTER}`}
            style={enterStep(1)}
          >
            You don&apos;t need an account to order: every piece can be asked about on
            WhatsApp.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
