import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { PageShell } from "@/components/layout/page-shell";
import { ENTER, enterStep } from "@/lib/motion";

export const metadata: Metadata = {
  title: "Sign up · Voxel",
  description: "Create your Voxel account.",
};

/**
 * /signup — Clerk's sign-up URL (NEXT_PUBLIC_CLERK_SIGN_UP_URL), reached from the
 * link under <SignIn />. Hash routing, for the same reason as /login.
 */
export default function SignupPage() {
  return (
    <PageShell>
      <section className="py-section" aria-label="Sign up">
        <div className="wrap flex flex-col items-center">
          <div className={`min-h-120 ${ENTER}`} style={enterStep(0)}>
            <Suspense>
              <SignUp routing="hash" />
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
