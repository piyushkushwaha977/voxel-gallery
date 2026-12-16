---
name: add-product
description: Add a product to the Voxel shelf — every field of the Product type in lib/products.ts, the No. numbering, the category and tag enums, and the public/img asset set each product needs. Use when adding, removing or editing a shelf product or its photos.
---

# Add a product

Products live in one place: the `RAW` array in `lib/products.ts`. Nothing else needs touching — `PRODUCTS` maps `RAW` and derives `layers` (`Math.round(h / layer)`), `PRODUCTS_BY_ID` indexes it, and the shelf, filters, product sheet and slicer all read from there.

`$ARGUMENTS` may name the product to add. If the user hasn't supplied the physical details (height, material, layer height, print time, lead time) or the photos, ask — they can't be invented, and `mins`/`h`/`layer` feed the "No. of layers" and print-time copy in the product sheet.

## Fields

Add one `RawProduct` object to `RAW` (it is `Omit<Product, "layers">` — never write `layers` by hand):

| field | notes |
|---|---|
| `id` | kebab-case slug, must equal `img` |
| `no` | catalogue number as a zero-padded string, e.g. `"011"`; shown as `No. 011`. Continue from the highest existing `no`. |
| `title`, `kind` | `kind` is the human label on the card, e.g. `"Action figure"`, `"Lamp"` |
| `cat` | one of `CategoryId`: `figures`, `minis`, `frames`, `lamps`, `keychains`, `desk`. A new category also needs the union, the `CATS` array and a label. |
| `price` | integer rupees, no separators (`3499`) — `formatPrice` in `lib/format.ts` renders it |
| `likes` | published sample count; the visitor's own like is added on top at render time |
| `tags` | `TagId[]` from `anime`, `fantasy`, `original`, `painted`, `functional`, `gift`. A new tag needs the union plus the `TAGS` array. |
| `blurb` / `desc` | one short line on the shelf card / the long paragraph in the sheet |
| `alt` | real alt text describing the photo, not the product name |
| `img` | basename of the image set in `public/img/` — same as `id` |
| `bg` | vitrine backdrop hex, **sampled from the photo** so the frame edge disappears |
| `sq` / `wide` | `Box` = where the subject sits in each crop, in % of the frame (`top`, `bottom`, `left`, `right`). Measure them from the actual images. |
| `h` | height in mm (integer) |
| `base`, `material`, `used`, `finish`, `lead` | display strings, e.g. `"Ø 80 mm round base"`, `"Resin"`, `"210 ml resin"`, `"Hand-painted, satin varnish"`, `"10 to 14 days"` |
| `layer` | layer height in mm (e.g. `0.05`, `0.2`) |
| `mins` | print time in minutes |
| `photos` | optional `{ file, alt }[]`, any number of extra photos for the product page's strip, after the main one |
| `video` | optional `{ file, alt, poster? }`, at most one clip; it plays with sound in the product page's vitrine |

Keep the field order of the existing entries so diffs stay readable.

## Images

Four WebP files per product in `public/img/`, named off `img`:

```
<img>-560.webp        square crop,  cards / thumbnails / sheet
<img>-896.webp        square crop,  2x
<img>-wide-800.webp   4:3 crop,     slicer from 1100px up
<img>-wide-1200.webp  4:3 crop,     2x
```

`sqSrc`/`sqSrcSet`/`wideSrcSet` in `lib/products.ts` build the `srcSet` from those names, and the markup uses a plain `<img>` with an `eslint-disable` for `@next/next/no-img-element` — `next/image` is intentionally not used. All four files must exist or the card renders broken.

## Product-page media (optional)

```
public/img/gallery/<file>-560.webp   square, thumbnail strip
public/img/gallery/<file>-896.webp   square, vitrine
public/video/<file>.mp4              H.264, 720p, short; keep its audio
public/video/<poster>.webp           optional still; without it the clip's first frame shows
```

`getGallery()` in `lib/catalog.ts` builds the paths. Record the source and license of any stock file in `public/CREDITS.md`.

## Checks

- `npm run build` (the verification gate — no tests in this repo)
- Load the page and confirm the card appears under its category filter, the sheet opens, and the vitrine `bg` blends with the photo edge
