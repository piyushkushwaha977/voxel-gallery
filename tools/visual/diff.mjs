import { readdir, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [base, cand] = process.argv.slice(2);
if (!base || !cand) {
  console.error("usage: node diff.mjs <baseline> <candidate>");
  process.exit(1);
}
const root = import.meta.dirname;
const A = path.join(root, "shots", base);
const B = path.join(root, "shots", cand);
const D = path.join(root, "shots", `diff-${base}-vs-${cand}`);
await mkdir(D, { recursive: true });

const files = (await readdir(A)).filter((f) => f.endsWith(".png"));
const results = [];
const missing = [];
for (const f of files) {
  let a, b;
  try {
    a = PNG.sync.read(await readFile(path.join(A, f)));
    b = PNG.sync.read(await readFile(path.join(B, f)));
  } catch {
    missing.push(f);
    continue;
  }
  if (a.width !== b.width || a.height !== b.height) {
    results.push({ f, pct: 100, note: `size ${a.width}x${a.height} -> ${b.width}x${b.height}` });
    continue;
  }
  const out = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, out.data, a.width, a.height, { threshold: 0.12, includeAA: false });
  if (n > 0) {
    await writeFile(path.join(D, f), PNG.sync.write(out));
    results.push({ f, pct: (n / (a.width * a.height)) * 100 });
  }
}
results.sort((x, y) => y.pct - x.pct);
const changed = results.filter((r) => r.pct >= 0.02);
console.log(`compared ${files.length}: ${results.length} differ, ${files.length - results.length} identical`);
if (missing.length) console.log(`missing in ${cand}: ${missing.join(", ")}`);
if (changed.length) {
  console.log(`\nchanged, worst first:`);
  for (const r of changed) console.log(`  ${r.pct.toFixed(2).padStart(6)}%  ${r.f}${r.note ? "  " + r.note : ""}`);
  console.log(`\ndiffs -> ${D}`);
} else console.log(`\nno meaningful visual change`);
