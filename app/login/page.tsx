import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { LoginForm } from "@/components/account/login-form";
import { ENTER, enterStep } from "@/lib/motion";

export const metadata: Metadata = {
  title: "Log in · Voxel",
  description: "Log in to your Voxel account.",
};

/** /login — the header's Log in link. A design for now: see LoginForm. */
export default function LoginPage() {
  return (
    <PageShell>
      <section className="py-section" aria-labelledby="login-title">
        <div className="wrap">
          <div
            className={`mx-auto w-full max-w-md rounded-xl border border-line bg-surface p-card shadow-e2 ${ENTER}`}
            style={enterStep(0)}
          >
            <p className="font-mono text-micro font-medium text-brass uppercase">Account</p>
            <h1 className="mt-3 font-display text-h2" id="login-title">
              Log in
            </h1>
            <p className="mt-3 text-ink-2">Good to see you again.</p>
            <LoginForm />
          </div>
          <p
            className={`mx-auto mt-6 max-w-md text-center text-mini text-ink-3 ${ENTER}`}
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
