import { config } from "dotenv";

/** The same env files prisma.config.ts reads, for a script that runs outside Next.js. */
config({ path: [".env.local", ".env"], quiet: true });
