---
name: styling
description: Voxel's styling rules — Tailwind utilities on the element, the custom mobile-first breakpoint scale, the design tokens in @theme, the data-theme dark variant, and the few things that stay in globals.css. Includes the four Tailwind traps that have already caused bugs here. Use when changing how anything looks, adding a section or component, adding a shadcn primitive, or touching app/globals.css.
---

# Voxel styling

Styling lives on the element in `className` — that is the convention here, and new CSS follows it. `app/globals.css` is tokens plus a short list of things a class attribute cannot express. **Do not move component rules back into the stylesheet.** When a utility string gets unwieldy, use a `cva` (see `lib/button.ts`) or an `@utility`, not a new `@layer components` rule.

## Tokens

All design values are `@theme` tokens, so utilities exist for them. Never hard-code a hex, a font stack, or a type size.

- **Colour**: `--bg`, `--bg-2`, `--surface`, `--ink`/`-2`/`-3`, `--line`/`-2`, `--mat` (cutting-mat green, the action colour), `--mat-hover`, `--on-mat`, `--brass` (marks measurements), `--like`, `--focus`; the dark custom-builds band `--band`, `--band-2`, `--band-ink`/`-2`, `--band-line`, `--band-accent`, `--cta`, `--on-cta`; product vitrines `--vitrine`, `--vitrine-shell`, `--vitrine-line`/`-2`, `--vitrine-glass`, `--on-vitrine`/`-2`/`-3`, `--layer`, `--layer-glow`, `--layerline`, `--ok`. Each is exposed as a utility: `bg-mat`, `text-on-vitrine-2`, `border-band-line`.
- **Type**: `font-display`, `font-body`, `font-mono`; sizes `text-micro` (0.72rem), `text-mini`, `text-base`, `text-lede`, `text-title`, `text-h2`, `text-h1`, `text-price`, `text-sheet-title`.
- **Spacing**: `px-gutter` (the page gutter), `gap-hero`.
- **Animation**: `animate-hero-in`, `animate-blink`, `animate-nozzle`, `animate-scan`, `animate-pop`, `animate-sheet-in`, `animate-fade-in`.
- **Radii**: `--radius` is 10px and the scale maps exactly — `rounded-sm` 6, `rounded-md` 8, `rounded-lg` 10, `rounded-xl` 14, `rounded-2xl` 16. Every radius in the design is one of those; no arbitrary values needed.
- Spacing values are all even, so Tailwind's `.5` steps cover them exactly: 6px `1.5`, 10px `2.5`, 18px `4.5`, 50px `12.5`, 52px `13`.

The shadcn token names (`--primary`, `--muted`, …) are aliases onto the same palette; use them inside `components/ui/` only.

## Breakpoints

The scale is the design's own, in `@theme`, and everything is mobile-first:

`xs` 360 · `cta` 440 · `sm` 600 · `md` 700 · `nav` 861 · `lg` 960 · `xl` 1024 · `wide` 1100

Write the small-screen case as the base and add `sm:`/`lg:`/`wide:` on top. The 1100 value is mirrored in `hooks/use-media-query.ts` and in `<source media>`/`sizes` in `hero-slicer.tsx` — change them together.

## Four traps that have already caused bugs here

1. **`cn()` drops `leading-*`** when a later arbitrary `text-[…]` overrides the font size — the `cn` package treats an arbitrary size as able to carry a line-height. Write them as one token: `text-[0.94rem]/[1.1]`.
2. **Overlapping `max-*` variants race.** Two arbitrary variants at different breakpoints are not ordered predictably. Use mutually exclusive ranges (`max-sm:…`, `sm:max-xl:…`, `xl:…`) rather than a base value plus resets. This bit the spool strip's first-column padding.
3. **`peer-*` compiles to `~`, not `+`.** With several input+label pairs as flat siblings, a later label lights up when an *earlier* radio is checked. Wrap each pair in `<span className="contents">` — see `RadioChip` in `components/sections/custom-band.tsx`.
4. **`text-base` is the fluid body size**, not 1rem. Use `text-[1rem]` where the design means a literal value.

Two more: `font-stretch-*` exists but bare values must be integers (`font-stretch-108%` works, 87.5% needs `font-stretch-[87.5%]`), and font weights stay at the design's real values (`font-[650]`, `font-[720]`, `font-[760]`, `font-[780]`) because Archivo is a variable font.

## Dark mode

`next-themes` writes the resolved theme to `<html data-theme>`, and `app/globals.css` rewires the variant:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

So `dark:` works but a `.dark` class does nothing. Prefer `dark:` over a JS-held boolean — the theme toggle's icon swap uses `dark:hidden` / `hidden dark:block`, which is correct on the first paint instead of waiting for hydration. Every new colour needs a dark value in both `:root[data-theme="dark"]` and the `prefers-color-scheme` block.

## Buttons

`btn()` from `@/lib/button` — variants `primary` | `ghost` | `cta`, sizes `md` | `sm`. Compose extras with `cn(btn({ variant: "ghost" }), "max-sm:flex-auto")`. This is the site's button; `components/ui/button.tsx` is the separate shadcn primitive.

## What stays in `app/globals.css`

Only what a class attribute cannot express:

- tokens, `@layer base`, the global `prefers-reduced-motion: reduce` kill-switch
- `@utility wrap` (needs `max(gutter, env(safe-area-inset-*))`)
- `@utility art-mat-grid`, `art-band-grid`, `art-band-ruler`, `art-layered-text`, `art-ghost-film` — stacked gradients, masks, `background-clip: text`, and the slicer's filter-plus-blend tint
- the rules that read `--cut`, `--cutline`, `--fill`, `--bl/--br/--bt/--bb`, `--prog`, which `hero-slicer.tsx` writes up to 60×/second, and the `.stage.has-cut` / `.stage.is-printing` hooks
- the FAQ's `@supports (interpolate-size)` / `::details-content` animation

`applyBox()` now measures the rendered photo's `offsetWidth` rather than deriving it from the stage, so layout changes cannot silently misplace the cut line. Keep `.stage` as a class — three rules hang off it. Breakpoint values JS needs live in `lib/breakpoints.ts`.

## Adding a shadcn component

`npx shadcn@latest add <component>` — `components.json` pins the `radix-nova` style, `neutral` base, CSS variables and the `@/components/*` aliases, so it inherits the Voxel palette. Keep those files in shadcn's idiom; don't convert them to this file's conventions.

## After styling changes

`npm run build` is the verification gate — there are no tests. There is also no Tailwind-aware lint rule, so a misspelled utility fails silently; check the rendered page. If a change seems to have no effect, the dev server is probably serving a cached stylesheet: stop it, `rm -rf .next`, restart.
