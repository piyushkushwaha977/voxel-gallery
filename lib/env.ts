import "server-only";

/**
 * A required server-side variable, or a clear failure naming it. Every variable is
 * listed in .env.example; the values live in .env.local (never committed, never
 * printed). NEXT_PUBLIC_* values used in client code must be read as literal
 * `process.env.NEXT_PUBLIC_…` instead, or Next cannot inline them.
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set: add it to .env.local (see .env.example).`);
  }
  return value;
}
