/*
 * Are the animations actually running? The screenshot harness forces reduced
 * motion, so it never exercises them. This runs with motion enabled and asks the
 * browser which animations are live via Element.getAnimations().
 */
import { chromium } from "playwright";
import { newContext } from "./context.mjs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch();
const ctx = await newContext(browser, { viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
const page = await ctx.newPage();

const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok, detail });

await page.goto(BASE, { waitUntil: "domcontentloaded" });

// 1. hero entrance — must be running on the very first frames
await page.waitForTimeout(120);
const hero = await page.evaluate(() => {
  const els = [...document.querySelectorAll("h1, h1 span, #hero-ctas, section p")];
  const names = [];
  for (const el of els)
    for (const a of el.getAnimations())
      names.push({ name: a.animationName || a.constructor.name, delay: getComputedStyle(el).animationDelay });
  return names;
});
check("hero entrance (animate-hero-in)", hero.some((h) => h.name === "hero-in"), `${hero.length} running; delays ${[...new Set(hero.map((h) => h.delay))].join(",")}`);

await page.waitForTimeout(1500);
await page.evaluate(() => window.scrollTo(0, 0));

// 2. slicer status dot blink + nozzle while printing
const slicer = await page.evaluate(async () => {
  const out = { statusState: null, blink: false, nozzle: false, cutlineOpacity: null };
  const status = document.querySelector('[data-state]');
  out.statusState = status?.getAttribute("data-state") ?? null;
  const i = status?.querySelector("i");
  if (i) out.blink = i.getAnimations().some((a) => a.animationName === "blink");
  const nz = document.querySelector(".nozzle");
  if (nz) out.nozzle = nz.getAnimations().some((a) => a.animationName === "nozzle");
  const cl = document.querySelector(".cutline");
  if (cl) out.cutlineOpacity = getComputedStyle(cl).opacity;
  return out;
});
check("slicer status dot has a state", slicer.statusState !== null, `data-state=${slicer.statusState}`);

// 3. scroll reveals (motion/react writes inline opacity/transform)
await page.evaluate(() => document.querySelector("#how")?.scrollIntoView({ behavior: "instant", block: "center" }));
await page.waitForTimeout(900);
const reveal = await page.evaluate(() => {
  const el = document.querySelector("#how ol > *");
  if (!el) return null;
  const s = getComputedStyle(el);
  return { opacity: s.opacity, transform: s.transform };
});
check("scroll reveal settled visible", reveal !== null && Number(reveal.opacity) > 0.95, JSON.stringify(reveal));

// 4. card hover sheen (animate-scan on ::after)
await page.evaluate(() => document.querySelector("#shelf")?.scrollIntoView({ behavior: "instant", block: "center" }));
await page.waitForTimeout(400);
const card = page.locator("article").first();
await card.hover();
await page.waitForTimeout(150);
const scan = await page.evaluate(() => {
  const media = document.querySelector("article > div");
  if (!media) return { found: false };
  const anims = media.getAnimations({ subtree: true }).map((a) => a.animationName);
  return { found: true, anims };
});
check("card hover sheen (animate-scan)", scan.found && scan.anims.includes("scan"), JSON.stringify(scan.anims));

// 5. product sheet entrance
try {
  await card.getByRole("heading").getByRole("button").first().click({ timeout: 5000 });
  await page.locator('[role="dialog"]').waitFor({ timeout: 5000 });
  await page.waitForTimeout(80);
  const sheet = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    const o = document.querySelector('[data-state="open"]');
    return {
      dialog: d ? d.getAnimations().map((a) => a.animationName) : [],
      anyOpen: !!o,
    };
  });
  check("sheet entrance (animate-sheet-in)", sheet.dialog.includes("sheetIn"), JSON.stringify(sheet.dialog));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
} catch (e) {
  check("sheet entrance", false, e.message.split("\n")[0]);
}

// 6. FAQ expand height transition
try {
  const s = page.locator("details summary").nth(1);
  await s.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await s.click();
  await page.waitForTimeout(80);
  const faq = await page.evaluate(() => {
    const d = [...document.querySelectorAll("details")][1];
    return d ? d.getAnimations({ subtree: true }).length : -1;
  });
  check("FAQ expand transition", faq > 0, `${faq} running`);
} catch (e) {
  check("FAQ expand transition", false, e.message.split("\n")[0]);
}

// 7. the heart, signed out: it leads to the login page. (Its pop animation needs an
// account, which this harness does not have.) Last on this page, because it leaves it.
try {
  await page.locator("article button[aria-pressed]").first().click({ timeout: 5000 });
  await page.waitForURL((url) => url.pathname === "/login", { timeout: 10000 });
  check("signed-out heart leads to login", true, new URL(page.url()).pathname);
} catch (e) {
  check("signed-out heart leads to login", false, e.message.split("\n")[0]);
}

// 8. reduced motion really does suppress the hero entrance
const ctx2 = await newContext(browser, { viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const p2 = await ctx2.newPage();
await p2.goto(BASE, { waitUntil: "domcontentloaded" });
await p2.waitForTimeout(120);
const reduced = await p2.evaluate(() =>
  [...document.querySelectorAll("h1, h1 span")].flatMap((e) => e.getAnimations().map((a) => a.animationName)),
);
check("reduced motion suppresses hero entrance", !reduced.includes("hero-in"), JSON.stringify(reduced));
await ctx2.close();

await browser.close();

let bad = 0;
for (const r of results) {
  if (!r.ok) bad++;
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name.padEnd(42)} ${r.detail}`);
}
console.log(`\n${results.length - bad}/${results.length} passed`);
process.exit(bad ? 1 : 0);
