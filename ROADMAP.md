# What's left to build in Voxel

Built: client and admin roles, products and the hero in Neon, the wishlist, Clerk's webhook (through the ngrok tunnel), the admin panel (products with photos and video, hiding, shelf order, search; categories, tags and search shortcuts; a storage page that deletes unused uploads; a warning before unsaved changes are lost), the privacy and terms pages, and the shop's own "not found" and error pages, sitemap, `robots.txt` and link pictures. What remains, ordered by what stands between this and a real launch:

## 1. Your steps (no code)
- Add real extra photos and a video to the six opening pieces at `/admin/products`: the stock ones are gone, so each shows its main photo only. Their main photos are 896px wide; a larger one looks sharper on big screens.
- After changing main photos, run `npm run og` (with `npm run dev` running) so the shop's link picture shows your real pieces.
- Read `/privacy` and `/terms`. Decide on refunds and returns, which the terms don't mention yet, and add your hosting company to the privacy page once you have picked one.
- Check that you are allowed to sell pieces that look like characters other companies own.

## 2. Production launch
- Hosting: nothing is deployed yet. Every env var goes on the host, with `DATABASE_URL` and `SITE_URL` (the shop's address) available at build time, and `NEXT_PUBLIC_UPLOAD_ROOT=voxel-live`. Vercel's free plan is for non-commercial use only, so a shop needs its paid plan or another host.
- A live Clerk setup: a domain, your own Google sign-in credentials, the role claim in the session token, a first admin, and a live webhook with its own secret. Google wants the addresses of `/privacy` and `/terms` before "Continue with Google" can go live.
- Neon's `production` branch: `npm run db:deploy`, then a copy of the products, categories, tags and shortcuts from `dev`. The seed is not enough: it only knows the six opening pieces as they started, not the ones added since or any edit made in the admin panel. Give the live shop its own copies of the photos too, in the `voxel-live` folder, or deleting one while working locally would remove it from the live shop. Cloudinary keys on the host.
- Backups: Neon's free plan can go back 6 hours and no further. Build one command that saves the products, lists, settings and likes to a file, and use it for the copy above too.
- Once it is online, give Google the address of `/sitemap.xml` in Search Console.

## 3. Admin improvements for later
- Edit the custom-build price estimator (`lib/estimator.ts`) without code. It has its own list of kinds, separate from the categories.
- Sentences that name categories (the hero, page descriptions, the example words in the search box) are still in the code, so look them over after a big change to the categories.
- Save customer enquiries in the database. Today they go only to WhatsApp, Instagram or email.

## 4. Safety net
- No automated tests: the signed-in and admin checks are done by hand each time.
- Extend the screenshot harness to signed-in pages.
