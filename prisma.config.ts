import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

/*
 * The Prisma CLI (generate, migrate, studio) reads this file; the app does not.
 * Prisma 7 loads no env files of its own, so read the ones Next.js uses.
 * The CLI talks to Neon over the direct (unpooled) URL: migrations need a session
 * that PgBouncer's transaction pooling cannot give them. The app uses the pooled
 * DATABASE_URL, in lib/db.ts.
 */
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
