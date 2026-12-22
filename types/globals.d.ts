export {};

declare global {
  /**
   * The custom claims this app adds to Clerk's session token, set on the instance as
   * `{ "metadata": "{{user.public_metadata}}" }`. Typed here so `auth().sessionClaims`
   * and `useAuth().sessionClaims` know about them; lib/roles.ts still validates the
   * value before trusting it.
   */
  interface CustomJwtSessionClaims {
    metadata?: {
      role?: "client" | "admin";
    };
  }
}
