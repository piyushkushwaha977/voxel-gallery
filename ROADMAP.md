# What's left to build in Voxel

Built: client and admin roles, products and the hero in Neon, the wishlist, Clerk's webhook (through the ngrok tunnel), the admin panel (products with photos and video, hiding, shelf order, search), and the shop's own "not found" and error pages, sitemap, `robots.txt` and link pictures. What remains, ordered by what stands between this and a real launch:

## 1. Your steps (no code)
- Save your real WhatsApp number at `/admin/settings`, if you have not yet.
- Replace the six sample pieces' photos, prices, likes and text with real ones, then the footer's "Design preview" note can go.
- After that, run `npm run og` (with `npm run dev` running) so the shop's link picture shows your real pieces.

## 2. Production launch
- Hosting: nothing is deployed yet. Every env var goes on the host, with `DATABASE_URL` and `SITE_URL` (the shop's address) available at build time.
- A live Clerk setup: a domain, your own Google sign-in credentials, the role claim in the session token, a first admin, and a live webhook with its own secret.
- Neon's `production` branch: `npm run db:deploy`, then `npm run db:seed` once. Cloudinary keys on the host.
- Once it is online, give Google the address of `/sitemap.xml` in Search Console.

## 3. Admin improvements for later
- Clean up photos and videos that were uploaded but never saved: they stay in Cloudinary.
- Edit categories, tags and the custom-build price estimator (`lib/estimator.ts`) without code.
- Save customer enquiries in the database. Today they go only to WhatsApp, Instagram or email.

## 4. Safety net
- No automated tests: the signed-in and admin checks are done by hand each time.
- Extend the screenshot harness to signed-in pages.
