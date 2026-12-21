import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { requireEnv } from "@/lib/env";

/**
 * The app's one Prisma Client. It talks to Neon through Neon's serverless driver on
 * the pooled DATABASE_URL (the `-pooler` host), which suits short-lived serverless
 * functions; the Prisma CLI uses the direct URL instead (prisma.config.ts).
 *
 * Each client owns a connection pool, so development keeps it on globalThis: a hot
 * reload re-runs this module and would otherwise open a fresh pool every edit.
 */
function createClient() {
  const adapter = new PrismaNeon({ connectionString: requireEnv("DATABASE_URL") });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
