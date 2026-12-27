import type { Metadata } from "next";
import Link from "next/link";
import { TEXT_LINK, WrittenPage } from "@/components/layout/written-page";
import { getContact } from "@/lib/settings-data";

export const metadata: Metadata = {
  title: "Terms · Voxel",
  description: "How ordering from Voxel works: prices, timing, payment, delivery and care.",
  alternates: { canonical: "/terms" },
};

/**
 * /terms — what the shop already promises on its other pages (the questions, the steps,
 * the estimator), in one place. It adds no promise of its own, so when one of those
 * changes this has to change too. Refunds and returns are missing on purpose: the site has
 * never said anything about them, and only the owner can.
 */
export default async function TermsPage() {
  const { email } = await getContact();
  return (
    <WrittenPage
      eyebrow="Terms"
      title="How ordering works, in writing."
      lede="Voxel is one maker with one desk. You order by message, and nothing is printed until we agree."
      updated="28 December 2026"
      parts={[
        {
          heading: "Agreeing on an order",
          body: (
            <p>
              An order starts with a message on WhatsApp, Instagram or email. I confirm the size,
              the finish, the price and a ready date. Nothing is printed before you agree to them.
            </p>
          ),
        },
        {
          heading: "Prices",
          body: (
            <p>
              Prices are in Indian rupees. A different size changes the price. The custom-build
              tool gives an estimate; the final price comes after I see your reference.
            </p>
          ),
        },
        {
          heading: "Timing",
          body: (
            <p>
              Each piece shows how long it usually takes. The ready date you get in the chat is the
              one for your order.
            </p>
          ),
        },
        {
          heading: "Payment and delivery",
          body: (
            <p>
              We arrange both in the same chat, once you have approved the details. You can collect
              your order, or I pack it and send it by courier.
            </p>
          ),
        },
        {
          heading: "The pieces",
          body: (
            <>
              <p>
                If a print comes out wrong, I print it again before it reaches you. Everything is
                made for display and light handling.
              </p>
              <p>
                Keep pieces out of direct sun and away from heat: PLA starts to soften at around
                55 °C. Thin parts, such as blades and wing tips, are the most delicate.
              </p>
            </>
          ),
        },
        {
          heading: "Accounts",
          body: (
            <p>
              You don&apos;t need one to order. An account lets you like pieces and keep a wishlist.
              The{" "}
              <Link href="/privacy" className={TEXT_LINK}>
                privacy page
              </Link>{" "}
              says what is kept with it.
            </p>
          ),
        },
        {
          heading: "Questions",
          body: (
            <p>
              Write to{" "}
              <a href={`mailto:${email}`} className={TEXT_LINK}>
                {email}
              </a>
              , or ask in the chat.
            </p>
          ),
        },
      ]}
    />
  );
}
