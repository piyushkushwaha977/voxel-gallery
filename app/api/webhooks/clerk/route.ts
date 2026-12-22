import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { requireEnv } from "@/lib/env";
import { deleteUserByClerkId, fieldsFromWebhook, upsertUser } from "@/lib/users";

/**
 * POST /api/webhooks/clerk — Clerk's user events, keeping the `User` table in step.
 *
 * Deliveries carry no session, so the proxy lets this path through and the signature
 * is the only check: verifyWebhook rejects anything not signed with this endpoint's
 * secret (CLERK_WEBHOOK_SIGNING_SECRET, from the endpoint's page in the Clerk
 * Dashboard). Every write is an upsert or a delete, so a retried delivery is harmless.
 *
 * A 4xx or 5xx makes Clerk retry later, which is what a failed database write wants.
 */
export async function POST(req: NextRequest) {
  let evt;
  try {
    evt = await verifyWebhook(req, {
      signingSecret: requireEnv("CLERK_WEBHOOK_SIGNING_SECRET"),
    });
  } catch (err) {
    console.error("Clerk webhook rejected:", err instanceof Error ? err.message : err);
    return new Response("Webhook verification failed", { status: 400 });
  }

  switch (evt.type) {
    case "user.created":
    case "user.updated":
      await upsertUser(fieldsFromWebhook(evt.data));
      break;
    case "user.deleted":
      if (evt.data.id) await deleteUserByClerkId(evt.data.id);
      break;
    default:
      // Other events are not subscribed to; acknowledge them so Clerk stops retrying.
      break;
  }

  return new Response("OK", { status: 200 });
}
