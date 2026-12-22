# Visual harness

`npm run build` cannot see a visual regression, and this project has no tests. These
four scripts are what stands in for that. They drive a real Chromium against the dev
server, so **start `npm run dev` first**.

One-time, after a fresh `npm install`:

```bash
npx playwright install chromium
```

## The scripts

| command | what it does |
|---|---|
| `npm run visual:shots -- <label>` | 68 screenshots: 360/768/1100/1280 × light/dark × 9 states → `shots/<label>/` |
| `npm run visual:diff -- <a> <b>` | pixel-diffs two sets, worst first, writes diff images |
| `npm run visual:slicer -- <label>` | numeric dump of the slicer's geometry → `slicer-<label>.json` |
| `npm run visual:anim` | asserts the animations actually run, with motion enabled |

Typical use around a change:

```bash
npm run visual:shots -- before      # on the current code
# ...make the change...
npm run visual:shots -- after
npm run visual:diff -- before after
```

Output is gitignored.

## Things worth knowing before you trust a run

**Check for a stale stylesheet.** The dev server sometimes serves a cached CSS chunk
while the HTML updates — reliably after a new `@utility` is added. A whole run once
looked clean against code it was not testing. `shoot.mjs` guards against it:

```bash
EXPECT_CSS=art-ghost-film npm run visual:shots -- after
```

If it aborts, stop the dev server, `rm -rf .next`, and start it again.

**Every context comes from `context.mjs`,** which drops Clerk's bot-protection
requests (`*.protect.clerk.com`). They probe ports that never answer, so without it
no page reaches `networkidle` and every run times out on its first `goto`. Open new
contexts through `newContext(browser, options)`, not `browser.newContext()`.

**The noise floor is not zero.** Full-page shots (`-02-full`) can differ by one or two
percent purely from lazy images decoding at different moments, and at 360px the FAQ
shot moves with scroll position. Everything else should be pixel-identical. If you are
unsure whether a difference is real, run the same code twice and diff those two — that
is how the current floor was established.

**Full-page shots scroll the page first, slowly.** Every section below the hero
fades in with a scroll reveal, so a capture that never scrolled them into view shows
them blank. `settle()` steps half a screen at a time for that reason; don't speed it
up. Even so, the hero in a full-page shot can show a mid-print state: trust the
`-01-top` shots for the slicer.

**Screenshots run with reduced motion forced**, so they never exercise the animations.
`visual:anim` is the one that does, and it is a pass/fail check rather than an image
comparison.

**Selectors are role- and attribute-based on purpose** (`getByRole`, `aria-pressed`,
`[role="dialog"]`), so the harness survives class renames. Keep it that way — it was
written during a migration that renamed nearly every class in the codebase.

**`slicer-probe.mjs` exists because pixels are too coarse for the slicer.** It records
the custom properties `applyBox()` writes and where the cut line actually lands, at
four widths and five slider positions. That is how the 3px misalignment from the old
`(stageHeight * 4) / 3` assumption was found and confirmed fixed.
