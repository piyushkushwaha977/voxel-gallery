---
name: styling
description: Voxel's design system and styling rules — Tailwind utilities on the element, the type/spacing/radius/elevation/motion scales in @theme, the per-piece colour rule, the control-height and focus standard, the custom mobile-first breakpoints, the data-theme dark variant, and what stays in globals.css. Includes the Tailwind traps that have already caused bugs here. Use when changing how anything looks, adding a section or component, adding a shadcn primitive, or touching app/globals.css.
---

# Voxel styling

Styling lives on the element in `className`. `app/globals.css` is tokens plus a short list of things a class attribute cannot express. **Do not move component rules back into the stylesheet.** When a utility string gets unwieldy, use a `cva` (see `lib/button.ts`), a module-level class constant (see `CHIP` in `components/sections/shelf.tsx`), or an `@utility` — not a new `@layer components` rule.

**The page reads as designed because every value belongs to a scale.** Before writing a number, find its step. An arbitrary `text-[…]`, `p-[…]`, `rounded-[…]`, `shadow-[…]` or `duration-[…]` is a smell; there is almost always a token.

## Type — name a step, never hand-write leading or tracking

Eleven steps. Each carries its own line-height and letter-spacing, and the display steps carry their weight too, so markup is just `font-display text-h2`.

| step | size | for |
|---|---|---|
| `text-tick` | 10px | ruler numerals |
| `text-micro` | 11px | **uppercase mono labels** (carries +0.1em) |
| `text-mini` | 13px | captions, notes, footer |
| `text-ui` | 15px | chips, nav, small buttons, spec values, card blurbs |
| `text-body` | 16→17px | body (set on `<body>`) |
| `text-lede` | 18→21px | ledes, FAQ questions, mobile nav |
| `text-title` | 20→24px, 680 | card/step/aside titles |
| `text-numeral` | 22→26px, 780 | prices (add `tabular-nums`) |
| `text-h3` | 28→40px, 780 | sheet title |
| `text-h2` | 31→52px, 780 | section headings, the estimator's price |
| `text-h1` | 36→80px, 780 | the hero headline |

Fluid steps all run on one clamp formula locked to 360→1280px, so the ladder keeps its proportions; keep that formula if you add one (the comment above the scale gives it).

**Faces carry their width.** `font-display` is 106% wide and `font-mono` 87.5%, through `--font-*--font-variation-settings`, so never write `font-stretch-*`. Mono that is *not* an uppercase label (numbers, an email address) takes `tracking-mini` or `tracking-chip` instead of the label tracking.

Label recipe, used everywhere: `font-mono text-micro text-ink-3 uppercase` (section eyebrows add `font-medium text-brass`).

## Spacing, measures, radii, elevation, motion

- **4px grid.** Tailwind's whole steps only (`1 2 3 4 5 6 8 10 12 16 20 24`); no `.5` steps. Positioning nudges are the one exception.
- **Fluid spacing — the only clamps on the page:** `px-gutter` (page gutter, used by `wrap`), `gap-column` (major column gap), `py-section` (every section), `mb-block` (heading block → content), `p-card` (panels).
- **Measures:** `max-w-measure-short` 34ch, `max-w-measure` 46ch, `max-w-measure-long` 62ch.
- **Radii by role:** `rounded-sm` 4 tags · `rounded-md` 8 controls · `rounded-lg` 10 cards · `rounded-xl` 16 vitrine, estimator, sheet · `rounded-full` like button and theme toggle only.
- **Elevation, one formula, theme-aware:** `shadow-e1` hover lift · `e2` resting card · `e3` hovered card, the vitrine · `e4` overlays.
- **Motion:** every `transition-*` defaults to **140ms on `--ease-out`** (set via `--default-transition-*`), so `transition-colors` alone is complete. Slower things say `duration-240` (transform, panels) or `duration-520` (the colour cross-fade, image scale). Curves: `ease-out`, `ease-io`, `ease-pop` (the like pop only). Framer reveals use `EASE` from `lib/motion.ts`, the same curve.

## Colour

Never a raw hex outside the `:root` blocks. Tokens: `bg`, `bg-2`, `surface`, `ink`/`-2`/`-3`, `line`/`-2`, `mat` (fill) and `mat-ink` (text — they differ in dark mode, don't merge them), `mat-hover`, `on-mat`, `brass` (measurement ink on the page), `brass-2` (on dark surfaces), `like`, `focus`, `focus-on-dark`, `scrim`; the band `band`, `band-2`, `band-ink`/`-2`, `band-line`, `cta`, `on-cta`; vitrines `vitrine`, `vitrine-shell`, `vitrine-line`/`-2`, `vitrine-glass`, `on-vitrine`/`-2`/`-3`, `layerline`.

**The per-piece colour.** Each product has an `accent` in `lib/products.ts`, sampled from its photo.
- `--stage-accent` is the *current* hero piece's colour. The slicer writes it on `<html>`; it is registered with `@property`, so it cross-fades over 520ms. Use `bg-stage-accent`, `text-stage-accent`, `decoration-(--stage-accent)`.
- `--piece` is a *fixed* piece's colour, set inline on the element that owns it (a card, a thumbnail, a swatch). Not `--accent`: shadcn already uses that name.
- **Rule: the accent tints light and rules, never text, and never a surface larger than a card.** That is why it needs no contrast tuning. Where it sits on the light page and has to hold, deepen it toward ink: `color-mix(in_oklab,var(--stage-accent)_82%,var(--ink))`.

## Controls — the interaction standard

- **Two heights:** 52px (`min-h-13`, primary actions, `btn()` `md`) and 44px (`min-h-11`, everything secondary, `btn()` `sm`). Nothing interactive is under 44px.
- **Every control has hover, active and focus-visible.** Press is `active:translate-y-px`; outlines get `hover:border-ink hover:bg-bg-2`; quiet links `hover:text-ink`. Include `transform` in the transition list when you add the press.
- **One focus ring:** the global `outline: 2px solid var(--focus); outline-offset: 3px`. On the green band use `outline-focus-on-dark`. Inside a clipped surface use the inset variant `focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus-on-dark)]` (the layer slider).
- **Icons:** 20px default from `<Icon>`; `size-4` (16px) inside mono/micro contexts. No other sizes.
- `btn()` from `@/lib/button` — `primary` | `ghost` | `cta`, `md` | `sm`. `components/ui/button.tsx` is the separate shadcn primitive.

## Breakpoints

The design's own, mobile-first: `xs` 360 · `cta` 440 · `sm` 600 · `md` 700 · `nav` 861 · `lg` 960 · `xl` 1024 · `wide` 1100. The 1100 value is mirrored in `lib/breakpoints.ts`.

## Traps that have already caused bugs here

1. **`cn()` must know the type scale.** `lib/utils.ts` registers the `--text-*` step names with the merger; without that it reads `text-micro` as a colour and drops it when `text-ink-3` follows. **Add any new text step to that list.**
2. **`cn()` drops `leading-*`** when a later arbitrary `text-[…]` overrides the size. Write `text-[1rem]/[1.1]` as one token (rare now that steps carry leading).
3. **Overlapping `max-*` variants race.** Use mutually exclusive ranges (`max-sm:… sm:max-xl:… xl:…`).
4. **`peer-*` compiles to `~`, not `+`.** Wrap each input+label pair in `<span className="contents">` (see `RadioChip`).
5. **A hover background on a selectable control must not beat its selected state.** Scope it: `hover:not-aria-pressed:bg-bg-2`, `peer-not-checked:hover:bg-band`.

## Dark mode

`next-themes` writes `<html data-theme>`, and `dark:` is rewired to it with `@custom-variant`; a `.dark` class does nothing. Every new colour needs a value in both dark blocks (`prefers-color-scheme` and `[data-theme="dark"]`).

## What stays in `app/globals.css`

Tokens, `@layer base`, the reduced-motion kill switch, `@property --stage-accent`, and:
- `@utility wrap` (safe-area gutters), `art-mat-grid`, `art-band-grid`, `art-band-ruler`, `art-ghost-film`, and the mask utilities `art-vitrine-fade`, `art-scroll-fade`, `art-soft-edge`
- the rules reading the slicer's per-frame properties (`--cut`, `--cutline`, `--fill`, `--bl/--br/--bt/--bb`, `--prog`) and the `.stage` state hooks
- the FAQ's `@supports (interpolate-size)` animation

## Adding a shadcn component

`npx shadcn@latest add <component>`; keep those files in shadcn's idiom.

## After styling changes

`npm run build` is the gate; a misspelled utility fails silently, so look at the page — `npm run visual:shots` (see `tools/visual/README.md`). After adding an `@utility`, the dev server usually serves a stale stylesheet: stop it, `rm -rf .next`, restart.
