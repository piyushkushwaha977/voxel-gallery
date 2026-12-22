---
name: add-product
description: Add, edit or remove a Voxel product or its photos — where products live (Neon, via Prisma), the Product and HeroSlide tables, the No. numbering, the category and tag enums, the photo rules (local public/img set or a Cloudinary upload), the fixed six hero slides, and the seed. Use when adding, removing or editing a shelf product, its photos, or a hero slide's photo.
---

# Products

Products live in the database (`Product`, `ProductPhoto` and `HeroSlide` in `prisma/schema.prisma`). Pages read them through `lib/catalog-data.ts`, one cached query tagged `products` (and `hero`); client components get the list from `useCatalog()`. Nothing in the app imports product data from a file.

- **The admin panel is the way to add, edit or delete a product**, and to replace a hero slide's photo: `/admin` (admins only). Its actions validate with zod, write through Prisma and call `updateTag(...)` so every page picks the change up.
- **A fresh database** gets the six opening pieces and their six hero slides from `npm run db:seed` (`prisma/seed.ts`, data in `prisma/seed-data.ts`). The seed is create-only: it never overwrites a row that exists.

`$ARGUMENTS` may name the product. If the physical details (height, material, layer height, print time, lead time) or the photo are missing, ask: they cannot be invented, and `heightMm`/`layerMm`/`printMins` feed the layer count and print-time copy.

## Product fields

| column | notes |
|---|---|
| `slug` | kebab-case, unique; the URL `/products/<slug>` and the id client code uses. Fixed once created. |
| `no` | catalogue number, zero-padded string (`"011"`), shown as `No. 011`; continue from the highest |
| `title`, `kind` | `kind` is the card's label, e.g. `"Action figure"` |
| `category` | enum `figures minis frames lamps keychains desk` (= `CategoryId`). A new one needs the enum, a migration, the `CategoryId` union and `CATS` with a label. |
| `tags` | enum array from `anime fantasy original painted functional gift` (= `TagId`); a new tag needs the same four steps with `TAGS` |
| `price` | whole rupees (`3499`) |
| `baseLikes` | the published sample count; real likes are added on top |
| `blurb` / `description` / `alt` | card line / long paragraph / real alt text for the main photo |
| `img` / `imageId` | the main photo: local basename **or** Cloudinary public id, exactly one (a CHECK) |
| `bg` | backdrop hex, sampled from the photo's edge so the frame disappears |
| `accent` | the piece's colour; tints light and rules, never text |
| `boxTop/Bottom/Left/Right` | where the piece sits in the square photo, % of the frame: the height ruler's box |
| `heightMm`, `layerMm`, `printMins` | numbers; `layers` is derived (`round(heightMm / layerMm)`) |
| `base`, `material`, `used`, `finish`, `lead` | display strings, e.g. `"Ø 80 mm round base"`, `"10 to 14 days"` |
| `videoFile`/`videoAlt`/`videoPoster` | optional, at most one clip in `public/video` |
| `position` | shelf order ("Featured") |

`ProductPhoto` rows are the extra photos on the product page, in `position` order: `file` (a square pair in `public/img/gallery`) or `imageId`.

## Photos

`lib/images.ts` turns a row's reference into URLs:

```
local     public/img/<img>-560.webp, -896.webp            square: cards, sheet, page
          public/img/<img>-wide-800.webp, -wide-1200.webp  4:3: the hero slide only
          public/img/gallery/<file>-560.webp, -896.webp    extra photos
Cloudinary getCldImageUrl(id, c_fill, g_auto) at the same sizes
```

The admin's box editor measures the box on exactly these crops. Markup stays plain `<img>` with an `eslint-disable` for `@next/next/no-img-element`.

## The hero

Six `HeroSlide` rows, `position` 1–6, fixed: a CHECK and a unique `position` mean no seventh slide can exist, and a slide's product cannot be deleted. A slide holds only the 4:3 photo, the piece's box in it and that photo's backdrop; title, price, specs and accent come from its product. The admin can replace a slide's photo (with its box and backdrop) and nothing else. The order is deliberate: the two low-colour pieces (atlas, rescue) are never adjacent.

## Checks

- `npm run build` (the gate; it needs `DATABASE_URL`, since prerendering reads the catalogue)
- Load the page: the card appears under its category filter, the sheet opens, the vitrine `bg` blends with the photo edge
