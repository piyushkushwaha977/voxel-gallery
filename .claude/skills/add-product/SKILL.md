---
name: add-product
description: Add, edit, hide, reorder or remove a Voxel product, its photos or its video — where products live (Neon, via Prisma), the Product and HeroSlide tables, the No. numbering, the category and tag tables, the photo rules (local public/img set or a Cloudinary upload), the fixed six hero slides, and the seed. Use when adding, removing, hiding or editing a shelf product, its photos or video, the shelf order, or a hero slide's photo.
---

# Products

Products live in the database (`Product`, `ProductPhoto` and `HeroSlide` in `prisma/schema.prisma`). Pages read them through `lib/catalog-data.ts`, one cached query tagged `products` (and `hero`); client components get the list from `useCatalog()`. Nothing in the app imports product data from a file.

- **The admin panel is the way to add, edit, hide, reorder or delete a product**, to give it extra photos and a video, and to replace a hero slide's photo: `/admin` (admins only). Its actions validate with zod, write through Prisma and call `updateTag(...)` so every page picks the change up.
- **Uploads that no piece uses** (a form closed before saving, a photo swapped before saving) are listed and deleted at `/admin/storage`, once they are 24 hours old. An upload made any other way, by a script for example, shows up there too until a product uses it.
- **A fresh database** gets the six opening pieces and their six hero slides from `npm run db:seed` (`prisma/seed.ts`, data in `prisma/seed-data.ts`). It creates only what is missing, uploading a new piece's main photo from `prisma/photos` to Cloudinary first. It never overwrites an admin's edit, and seeds no extra photos, video or likes. The opening categories and tags come with the migrations; if an admin has deleted one a missing piece needs, the seed stops and names it.

`$ARGUMENTS` may name the product. If the physical details (height, material, layer height, print time, lead time) or the photo are missing, ask: they cannot be invented, and `heightMm`/`layerMm`/`printMins` feed the layer count and print-time copy.

## Product fields

| column | notes |
|---|---|
| `slug` | kebab-case, unique; the URL `/products/<slug>` and the id client code uses. Fixed once created. |
| `no` | catalogue number, zero-padded string (`"011"`), shown as `No. 011`; continue from the highest |
| `title`, `kind` | `kind` is the card's label, e.g. `"Action figure"` |
| `categoryId` | one `Category`, by its id (`figures`, `lamps`…). Add, rename, reorder or delete categories at `/admin/categories`, never in code |
| `tags` | any number of `Tag` rows, edited on the same page. Cards show them in the tags' own order |
| `price` | whole rupees (`3499`) |
| `baseLikes` | the starting count, 0 for every piece; real likes are added on top. Never make likes up |
| `blurb` / `description` / `alt` | card line / long paragraph / real alt text for the main photo |
| `imageId` / `img` | the main photo: a Cloudinary public id **or** a local basename, exactly one (a CHECK). Always `imageId`: no local square photo is left |
| `bg` | backdrop hex, sampled from the photo's edge so the frame disappears |
| `accent` | the piece's colour; tints light and rules, never text |
| `boxTop/Bottom/Left/Right` | where the piece sits in the square photo, % of the frame: the height ruler's box |
| `heightMm`, `layerMm`, `printMins` | numbers; `layers` is derived (`round(heightMm / layerMm)`) |
| `base`, `material`, `used`, `finish`, `lead` | display strings, e.g. `"Ø 80 mm round base"`, `"10 to 14 days"` |
| `videoFile` + `videoPoster` / `videoId` | optional, at most one clip: a Cloudinary public id **or** a local pair in `public/video` (none is left), never both (a CHECK). An upload's cover is its first frame. |
| `videoAlt` | what the clip shows; required with either |
| `position` | shelf order ("Featured"); the admin's Move up / Move down renumber it 1, 2, 3… |
| `hidden` | off the shop everywhere, its own page included; likes are kept. Never a hero piece. |

`ProductPhoto` rows are the extra photos on the product page, in `position` order: `imageId`, or `file` (a square pair in `public/img/gallery`; none is left), each with an `alt`. At most 8. A save in the admin rewrites all of a piece's rows, so never keep a row id.

## Photos

`lib/images.ts` turns a row's reference into URLs:

```
local     public/img/<img>-wide-800.webp, -wide-1200.webp  4:3: the hero slide only, on computers
Cloudinary getCldImageUrl(id, c_fill, g_auto) at the same sizes
          previewImage(): the main photo on its backdrop, 1200 x 630 JPEG, for shared links
          videoClip(): the clip at most 1280px wide, and its first frame as the cover
```

The admin's box editor measures the box on exactly these crops. Markup stays plain `<img>` with an `eslint-disable` for `@next/next/no-img-element`.

## The hero

Six `HeroSlide` rows, `position` 1–6, fixed: a CHECK and a unique `position` mean no seventh slide can exist, and a slide's product cannot be deleted. A slide holds only the 4:3 photo, the piece's box in it and that photo's backdrop; title, price, specs and accent come from its product. The admin can replace a slide's photo (with its box and backdrop) and nothing else. The order is deliberate: the two low-colour pieces (atlas, rescue) are never adjacent.

## Checks

- `npm run build` (the gate; it needs `DATABASE_URL`, since prerendering reads the catalogue)
- Load the page: the card appears under its category filter, the sheet opens, the vitrine `bg` blends with the photo edge
