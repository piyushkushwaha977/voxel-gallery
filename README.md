# Voxel

A shop window for 3D-printed figures, miniatures, frames, lamps and desk pieces, each finished by hand. Visitors browse and like pieces, then ask about one on WhatsApp, Instagram or by email. There is no cart and no online payment.

![Three printed pieces beside the words: Printed layer by layer. Finished by hand.](app/opengraph-image.jpg)

- **The shop:** a hero you can slice layer by layer, a shelf, an Explore page with search and filters, a page per piece with photos and a video, and a wishlist for signed-in visitors.
- **The admin panel (`/admin`):** add, edit, hide, reorder and delete pieces, upload photos and videos, organise them with categories, tags and search shortcuts, change the hero's photos, delete uploads nothing uses, manage who is an admin, and set the WhatsApp number, email address and Instagram name.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript. Clerk handles sign-in, Neon Postgres (through Prisma) holds the products, Cloudinary holds the uploads.

## Run it on your computer

You need Node.js 22.12 or newer, and accounts with Clerk, Neon and Cloudinary (their free plans are enough).

```bash
npm install
cp .env.example .env.local     # then fill in the values; the file says where each one comes from
npm run db:deploy              # creates the tables
npm run db:seed                # adds the six opening pieces, photos included
npm run dev                    # http://localhost:3000
```

**To get into `/admin`:** in the Clerk Dashboard, add this to the session token's claims (Sessions → Customize session token):

```json
{ "metadata": "{{user.public_metadata}}" }
```

Then set your own user's public metadata to `{ "role": "admin" }`, and sign out and in again. Anyone else who opens `/admin` gets a "not found" page.

## Commands

| command | what it does |
|---|---|
| `npm run dev` | the site on your computer, updating as you edit |
| `npm run build` | the production build; also the main check before a commit |
| `npm run lint` | code style and common mistakes |
| `npm run db:studio` | look at the database in the browser |
| `npm run db:migrate -- --name <change>` then `npm run db:generate` | after editing `prisma/schema.prisma` |
| `npm run og` | redraw the pictures shown when a link is shared (needs `npm run dev`) |
| `npm run webhooks:tunnel` | lets Clerk reach your computer, so account changes arrive |
| `npm run visual:shots -- <name>` | screenshots of the shop, to compare before and after a change |

## Where things are

| folder | what is in it |
|---|---|
| `app/` | the pages, the admin panel and the API routes |
| `components/` | the parts the pages are made of |
| `lib/` | reading and writing data, roles, search, shared settings |
| `prisma/` | the database's tables, their history, and the opening pieces |
| `tools/` | screenshots, link pictures and the webhook tunnel |

`CLAUDE.md` explains how the parts work and why. `ROADMAP.md` lists what is left before launch.
