import type { Metadata } from "next";
import { TEXT_LINK, WrittenPage } from "@/components/layout/written-page";
import { getContact } from "@/lib/settings-data";

export const metadata: Metadata = {
  title: "Privacy · Voxel",
  description: "What the Voxel site keeps about you, where it is kept, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

/**
 * /privacy — what the site does with visitors' details. Every line describes something in
 * the code, so it has to change with it: a new service, a new column on User, or anything
 * new kept in the browser (lib/site-config.ts) belongs here, with a new date.
 */
export default async function PrivacyPage() {
  const { email } = await getContact();
  return (
    <WrittenPage
      eyebrow="Privacy"
      title="What this site knows about you."
      lede="You can look around and order without an account. Here is what is kept when you use the site, and how to have it deleted."
      updated="28 December 2026"
      parts={[
        {
          heading: "If you only look around",
          body: (
            <>
              <p>There are no ads here, and nothing that follows you to other sites.</p>
              <p>
                Your browser remembers a few things for you: light or dark mode, your recent
                searches, and how you like to see the Explore page. They stay on your device until
                you clear this site&apos;s data.
              </p>
              <p>
                The login service sets cookies to know whether you are signed in. As with any
                website, the companies that run the site and store its photos receive your IP
                address when a page loads.
              </p>
            </>
          ),
        },
        {
          heading: "If you make an account",
          body: (
            <>
              <p>
                You sign up with an email address and a password, or with Google. Google then
                shares your name, your email address and your profile picture. I never see your
                password.
              </p>
              <p>
                The shop keeps your email address, your name and picture if there are any, the day
                you joined, and which pieces you liked. This is used to sign you in, to show you
                your wishlist, and to count likes. Visitors see how many likes a piece has, never
                whose they are.
              </p>
            </>
          ),
        },
        {
          heading: "If you send a message",
          body: (
            <p>
              It goes through WhatsApp, Instagram or your email app, and their own privacy rules
              apply there. The site doesn&apos;t keep a copy. What you choose in the custom-build
              estimate isn&apos;t saved either.
            </p>
          ),
        },
        {
          heading: "Who else is involved",
          body: (
            <>
              <p>The site runs on services from other companies. Each gets only what its job needs:</p>
              <ul className="m-0 grid list-disc gap-2 pl-5">
                <li>Clerk looks after accounts and signing in.</li>
                <li>Google, only if you choose to continue with Google.</li>
                <li>Neon runs the database, with the account details and likes named above.</li>
                <li>Cloudinary stores the product photos and videos and sends them to your browser.</li>
                <li>Vercel runs the website and receives your IP address when you open a page.</li>
              </ul>
            </>
          ),
        },
        {
          heading: "Seeing or deleting your details",
          body: (
            <p>
              Write to{" "}
              <a href={`mailto:${email}`} className={TEXT_LINK}>
                {email}
              </a>{" "}
              from the address you signed up with, and I&apos;ll send you what the shop has about
              you, or delete it. When an account is deleted, its likes go with it.
            </p>
          ),
        },
      ]}
    />
  );
}
