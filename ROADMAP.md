# What's left to build in Voxel

Built: client and admin roles, products and the hero in Neon, the wishlist, Clerk's webhook (through the ngrok tunnel), and the admin panel with its sidebar, extra photos and a video for every product, hiding, shelf order and search. What remains, ordered by what stands between this and a real launch:

## 1. Your steps (no code)
- Save your real WhatsApp number at `/admin/settings`, if you have not yet.
- Replace the six sample pieces' photos, prices, likes and text with real ones, then the footer's "Design preview" note can go.

## 2. Site gaps (suggested next round)
- No designed "page not found" or error page (only products have one), so a customer opening `/admin` sees Next's plain 404.
- Nothing that helps Google list the pages (`sitemap.xml`, `robots.txt`), and no preview image when a link is shared.
- Explore's "Most liked" sort (and the "Most loved" shortcut) ranks by the sample counts only and ignores real likes.
- Outline buttons in the shop have lost their outline: `btn({ variant: "ghost" })` needs `cn()` around it, or the base's transparent border wins. Fixed in the admin; still to do in `app/products/[slug]/page.tsx`, `explore-results.tsx`, `product-contact.tsx`, `shelf.tsx`, `product-sheet.tsx` and `wishlist-grid.tsx`.
- `README.md` says nothing about the shop.

## 3. Admin improvements for later
- Clean up photos and videos that were uploaded but never saved: they stay in Cloudinary.
- Edit categories, tags and the custom-build price estimator (`lib/estimator.ts`) without code.
- Save customer enquiries in the database. Today they go only to WhatsApp, Instagram or email.

## 4. Production launch
- Hosting: nothing is deployed yet. Every env var goes on the host, with `DATABASE_URL` available at build time.
- A live Clerk setup: a domain, your own Google sign-in credentials, the role claim in the session token, a first admin, and a live webhook with its own secret.
- Neon's `production` branch: `npm run db:deploy`, then `npm run db:seed` once. Cloudinary keys on the host.

## 5. Safety net
- No automated tests: the signed-in and admin checks are done by hand each time.
- Extend the screenshot harness to signed-in pages.
