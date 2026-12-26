/**
 * Makes the pictures that show when a link to the shop is shared (WhatsApp, Instagram):
 *
 *   app/opengraph-image.jpg     the shop's own, from the logo, the headline and three pieces
 *   public/img/<name>-og.jpg    one per built-in product photo; uploads get theirs from
 *                               Cloudinary (previewImage() in lib/images.ts)
 *
 *   npm run og                      with `npm run dev` running; the first three pieces
 *   npm run og -- dragon-lamp …     name the pieces, left to right
 *
 * It draws on the running site's Explore page, so the fonts, colours, logo and photos
 * are the shop's current ones. Run it again after the products change.
 */
import { chromium } from "playwright";
import { newContext } from "../visual/context.mjs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const SIZE = { width: 1200, height: 630 };
const wanted = process.argv.slice(2);

const browser = await chromium.launch();
const ctx = await newContext(browser, { viewport: SIZE, colorScheme: "dark", reducedMotion: "reduce" });
const page = await ctx.newPage();
await page.goto(`${BASE}/explore`, { waitUntil: "load" });
await page.locator("main a[data-card-open]").first().waitFor();

const pieces = await page.evaluate(() => {
  // one card per piece: its link, and its photo at the largest size on offer
  return [...document.querySelectorAll("main a[data-card-open]")].map((link) => {
    const card = link.closest('[style*="--vbg"]');
    const largest = card.querySelector("img[srcset]").getAttribute("srcset").split(/,\s+/).pop();
    return {
      slug: link.getAttribute("href").split("/").pop(),
      src: largest.split(" ")[0],
      bg: card.style.getPropertyValue("--vbg"),
    };
  });
});
const chosen = wanted.length ? wanted.map((s) => pieces.find((p) => p.slug === s)) : pieces.slice(0, 3);
if (chosen.length !== 3 || chosen.includes(undefined)) {
  console.error(`Name three of: ${pieces.map((p) => p.slug).join(", ")}`);
  process.exit(1);
}

/** Replaces the page with one drawing, waits for its photos, and saves it. */
async function shoot(html, path) {
  await page.evaluate((markup) => {
    document.body.innerHTML = markup;
    document.body.style.cssText = "margin:0;overflow:hidden";
  }, html);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await page.screenshot({ path, type: "jpeg", quality: 86 });
  console.log(path);
}

const logo = await page.evaluate(() => document.querySelector("header svg").outerHTML);
const display = "font-family:var(--font-archivo);font-variation-settings:'wdth' 106;font-weight:780;letter-spacing:-0.035em";
// The photos fade into their own near-black backdrop, so the three stand on one ground.
const piece = (p, left, size, z) =>
  `<img src="${p.src}" style="position:absolute;left:${left}px;bottom:0;width:${size}px;height:${size}px;object-fit:cover;z-index:${z};mix-blend-mode:lighten">`;

for (const p of pieces.filter((p) => p.src.startsWith("/img/"))) {
  const file = p.src.replace(/^\/img\//, "").replace(/-896\.webp$/, "");
  await shoot(
    `<div style="display:grid;place-items:center;width:1200px;height:630px;background:${p.bg}"><img src="${p.src}" style="width:630px;height:630px"></div>`,
    `public/img/${file}-og.jpg`,
  );
}

await shoot(
  `<div style="position:relative;width:1200px;height:630px;background:var(--vitrine);color:#ecf2eb;overflow:hidden">
    ${piece(chosen[0], 520, 400, 1)}${piece(chosen[2], 860, 400, 1)}${piece(chosen[1], 660, 470, 2)}
    <div style="position:absolute;z-index:3;left:64px;top:56px" id="logo">${logo}</div>
    <div style="position:absolute;z-index:3;left:60px;top:146px;${display};font-size:76px;line-height:1.04">
      Printed<br><span style="text-decoration:underline;text-decoration-color:var(--mat);text-decoration-thickness:.06em;text-underline-offset:.14em;text-decoration-skip-ink:none">layer by layer.</span><br>
      <span style="color:#aeb7ad">Finished<br>by hand.</span>
    </div>
    <div style="position:absolute;z-index:3;left:64px;bottom:60px;font-family:var(--font-martian-mono);font-variation-settings:'wdth' 87.5;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:#aeb7ad">Figures · Lamps · Desk pieces</div>
  </div>
  <style>#logo svg{width:190px!important;height:47px!important}</style>`,
  "app/opengraph-image.jpg",
);
await browser.close();
