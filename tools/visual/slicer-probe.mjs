/*
 * Numeric probe of the slicer's geometry: node slicer-probe.mjs <label>
 *
 * Pixels alone cannot tell you the cut line is one percent off the subject's
 * edge, and the static screenshots never drag the slider. This records the
 * custom properties applyBox() writes and where the cut line actually lands,
 * so before/after can be compared exactly.
 */
import { chromium } from "playwright";
import { newContext } from "./context.mjs";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const LABEL = process.argv[2] || "probe";
const BASE = process.env.BASE_URL || "http://localhost:3000";

const read = async (page) =>
  page.evaluate(() => {
    const stage = document.querySelector(".stage");
    const body = stage?.parentElement;
    const cut = document.querySelector(".cutline");
    const img = stage?.querySelector(".solid img, picture.solid img") || stage?.querySelector("img");
    const num = (el, prop) => (el ? getComputedStyle(el).getPropertyValue(prop).trim() : null);
    const r = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
    };
    const sr = r(stage);
    const cr = r(cut);
    return {
      vars: {
        bl: num(stage, "--bl"),
        br: num(stage, "--br"),
        bt: num(body, "--bt"),
        bb: num(body, "--bb"),
        cut: num(stage, "--cut"),
        cutline: num(stage, "--cutline"),
        fill: num(body, "--fill"),
      },
      stage: sr,
      img: r(img),
      cutline: cr,
      // where the cut line sits inside the stage, in % — the number that matters
      cutlineInStage:
        sr && cr
          ? {
              left: +(((cr.x - sr.x) / sr.w) * 100).toFixed(2),
              right: +(((sr.x + sr.w - (cr.x + cr.w)) / sr.w) * 100).toFixed(2),
              top: +(((cr.y - sr.y) / sr.h) * 100).toFixed(2),
            }
          : null,
      aria: (() => {
        const s = document.querySelector('[role="slider"]');
        return s ? { now: s.getAttribute("aria-valuenow"), text: s.getAttribute("aria-valuetext") } : null;
      })(),
    };
  });

const out = {};
const browser = await chromium.launch();
for (const w of [360, 768, 1100, 1280]) {
  const ctx = await newContext(browser, { viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  // stop the auto-rotation and pin to the first piece
  const pause = page.getByRole("button", { name: /Pause the piece rotation/i });
  if (await pause.count()) await pause.first().click().catch(() => {});
  const thumbs = page.locator("[aria-pressed]").filter({ has: page.locator("img") });
  if (await thumbs.count()) await thumbs.first().click().catch(() => {});
  await page.waitForTimeout(600);

  const steps = {};
  steps.initial = await read(page);

  const slider = page.getByRole("slider").first();
  if (await slider.count()) {
    await slider.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await slider.focus();
    for (const [name, presses] of [["quarter", 8], ["half", 8], ["most", 10]]) {
      for (let i = 0; i < presses; i++) await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(350);
      steps[name] = await read(page);
    }
    await page.keyboard.press("Home");
    await page.waitForTimeout(350);
    steps.home = await read(page);
    await page.keyboard.press("End");
    await page.waitForTimeout(350);
    steps.end = await read(page);
  }
  out[w] = steps;
  await ctx.close();
}
await browser.close();

const file = path.join(import.meta.dirname, `slicer-${LABEL}.json`);
await writeFile(file, JSON.stringify(out, null, 1));
console.log("wrote", file);
for (const [w, steps] of Object.entries(out)) {
  const s = steps.half;
  if (!s) continue;
  console.log(
    `${w}px  bl=${s.vars.bl} br=${s.vars.br} cut=${s.vars.cut}  ` +
      `cutline-in-stage L=${s.cutlineInStage?.left}% R=${s.cutlineInStage?.right}% T=${s.cutlineInStage?.top}%  ` +
      `img=${s.img?.w}x${s.img?.h} stage=${s.stage?.w}x${s.stage?.h}`,
  );
}
