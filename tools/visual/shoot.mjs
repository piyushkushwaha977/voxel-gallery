/*
 * Voxel visual harness.  node shoot.mjs <label>
 * Selectors are role/attribute based so they survive class renames.
 * EXPECT_CSS=<substring> guards against a dev server serving a cached stylesheet.
 */
import { chromium } from "playwright";
import { newContext } from "./context.mjs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const LABEL = process.argv[2];
if (!LABEL) {
  console.error("usage: node shoot.mjs <label>");
  process.exit(1);
}
const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = path.join(import.meta.dirname, "shots", LABEL);

const VIEWPORTS = [
  { name: "360", width: 360, height: 820 },
  { name: "768", width: 768, height: 1024 },
  { name: "1100", width: 1100, height: 900 },
  { name: "1280", width: 1280, height: 900 },
];
const THEMES = ["light", "dark"];
let shot = 0;
const fails = [];

async function assertFreshCss(browser) {
  const ctx = await newContext(browser);
  const page = await ctx.newPage();
  let css = "";
  page.on("response", async (r) => {
    if (r.url().endsWith(".css")) {
      try {
        css += await r.text();
      } catch {}
    }
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await ctx.close();
  console.log(`stylesheet: ${css.length} bytes`);
  const want = process.env.EXPECT_CSS;
  if (want && !css.includes(want)) {
    throw new Error(`STALE CSS: served stylesheet lacks ${JSON.stringify(want)} - restart the dev server.`);
  }
}

async function center(loc) {
  await loc.evaluate((el) =>
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }),
  );
  await loc.page().waitForTimeout(150);
}

/** The slicer auto-rotates; freeze it or every run differs. */
async function freezeSlicer(page) {
  const pause = page.getByRole("button", { name: /Pause the piece rotation/i });
  if ((await pause.count()) && (await pause.first().isVisible())) {
    await pause.first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  const thumbs = page.locator("[aria-pressed]").filter({ has: page.locator("img") });
  if (await thumbs.count()) {
    await thumbs.first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
}

async function settle(page) {
  await page.evaluate(async () => {
    // Half a screen at a time, slowly enough for every scroll reveal (motion's
    // whileInView, amount 0.25) to fire and finish, or full-page shots show the
    // sections below the hero as blank.
    const step = Math.round(window.innerHeight / 2);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    await new Promise((r) => setTimeout(r, 700));
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page
    .waitForFunction(
      () => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0),
      null,
      { timeout: 15000 },
    )
    .catch(() => {});
  await page.waitForTimeout(400);
}

async function snap(page, name) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  shot++;
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  await assertFreshCss(browser);

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      const tag = `${vp.name}-${theme}`;
      const ctx = await newContext(browser, {
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      await ctx.addInitScript(
        ([k, v]) => {
          try {
            localStorage.setItem(k, v);
          } catch {}
        },
        ["voxel-theme", theme],
      );
      const page = await ctx.newPage();
      try {
        await page.goto(BASE, { waitUntil: "domcontentloaded" });
        await settle(page);
        await freezeSlicer(page);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        await snap(page, `${tag}-01-top`);
        await page.screenshot({ path: path.join(OUT, `${tag}-02-full.png`), fullPage: true });
        shot++;

        try {
          // by place, not by name: an admin can rename any of them. The first chip is All.
          const cat = page.getByRole("group", { name: "Category" }).getByRole("button").nth(1);
          await center(cat);
          await cat.click({ timeout: 4000 });
          const tagChips = page.getByRole("group", { name: "Narrow by" }).getByRole("button");
          const nth = Math.min(3, (await tagChips.count()) - 1);
          if (nth >= 0) await tagChips.nth(nth).click({ timeout: 4000 }).catch(() => {});
          await page.waitForTimeout(350);
          await snap(page, `${tag}-03-shelf-filtered`);
          await cat.click({ timeout: 4000 }).catch(() => {});
          await page.waitForTimeout(200);
        } catch (e) {
          fails.push(`${tag} shelf: ${e.message.split("\n")[0]}`);
        }

        try {
          const firstCard = page.locator("article").first();
          await center(firstCard);
          await firstCard.getByRole("heading").getByRole("button").first().click({ timeout: 6000 });
          await page.locator('[role="dialog"]').waitFor({ timeout: 6000 });
          await page.waitForTimeout(400);
          await snap(page, `${tag}-04-sheet`);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(300);
        } catch (e) {
          fails.push(`${tag} sheet: ${e.message.split("\n")[0]}`);
        }

        try {
          const s = page.locator("details summary");
          if ((await s.count()) > 1) {
            await center(s.nth(1));
            await s.nth(1).click({ timeout: 4000 });
            await page.waitForTimeout(400);
            await snap(page, `${tag}-05-faq-open`);
          }
        } catch (e) {
          fails.push(`${tag} faq: ${e.message.split("\n")[0]}`);
        }

        try {
          const radios = page.locator('input[type="radio"]');
          const n = await radios.count();
          for (let i = 0; i < n; i++) {
            if (!(await radios.nth(i).isChecked())) {
              await center(radios.nth(i));
              await radios.nth(i).click({ force: true, timeout: 4000 });
              break;
            }
          }
          await page.waitForTimeout(300);
          const est = page.locator("output").first();
          if (await est.count()) await center(est);
          await page.waitForTimeout(200);
          await snap(page, `${tag}-06-estimator`);
        } catch (e) {
          fails.push(`${tag} estimator: ${e.message.split("\n")[0]}`);
        }

        try {
          const menu = page.locator("header button[aria-expanded]").first();
          if ((await menu.count()) && (await menu.isVisible())) {
            await page.evaluate(() => window.scrollTo(0, 0));
            await menu.click({ timeout: 4000 });
            await page.waitForTimeout(350);
            await snap(page, `${tag}-07-mobilenav`);
            await menu.click({ timeout: 4000 }).catch(() => {});
          }
        } catch (e) {
          fails.push(`${tag} mobilenav: ${e.message.split("\n")[0]}`);
        }

        try {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.keyboard.press("Tab");
          await page.keyboard.press("Tab");
          await page.waitForTimeout(200);
          await snap(page, `${tag}-08-focus`);
        } catch (e) {
          fails.push(`${tag} focus: ${e.message.split("\n")[0]}`);
        }

        // the slicer mid-slice: the state static shots never reach
        try {
          const slider = page.getByRole("slider").first();
          if ((await slider.count()) && (await slider.isVisible())) {
            await center(slider);
            await slider.focus();
            // Home first: a fixed number of presses from an unknown start is not
            // deterministic, and the cut position swamps the diff.
            await page.keyboard.press("Home");
            await page.waitForTimeout(400);
            for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
            await page.waitForTimeout(700);
            await snap(page, `${tag}-09-slicer-cut`);
          }
        } catch (e) {
          fails.push(`${tag} slicer-cut: ${e.message.split("\n")[0]}`);
        }
      } catch (e) {
        fails.push(`${tag} FATAL: ${e.message.split("\n")[0]}`);
      } finally {
        await ctx.close();
      }
      console.log(`  ${tag} done`);
    }
  }
  await browser.close();
  console.log(`\n${shot} screenshots -> ${OUT}`);
  if (fails.length) {
    console.log(`\n${fails.length} state(s) not captured:`);
    for (const f of fails) console.log(`  - ${f}`);
  }
}

run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
