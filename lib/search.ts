import type { Product, Term } from "./products";

/**
 * Search over the catalogue, shared by the header's search box and /explore?q=.
 *
 * It is deliberately small: words are matched by prefix ("drag" finds "dragon"),
 * accents and case are ignored, a trailing plural "s" is forgiven, and everyday words
 * stand for the catalogue's own ("present" finds gift-ready pieces, "light" finds
 * lamps). Every word typed has to match somewhere, so each one narrows the list; the
 * score only orders what is left.
 *
 * The everyday words are the "Search words" an admin gives each category and tag. One
 * finds everything in its category or tag, and any other piece that names it.
 *
 * It runs on plain data, so the server (explore) and the browser (suggestions) give
 * the same answer. When the catalogue moves to Postgres this becomes a full-text
 * query and the callers stay the same.
 */

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Everyday words that stand for something other than a category or a tag. */
const OTHER_WORDS = new Map([
  ["light", "led"],
  ["glow", "led"],
  ["collectible", "collector"],
  ["scene", "diorama"],
  ["gaming", "controller"],
  ["gamer", "controller"],
]);

type Field = { words: string[]; weight: number };

function words(...parts: (string | undefined)[]): string[] {
  return normalize(parts.filter(Boolean).join(" ")).split(" ").filter(Boolean);
}

/** Per product, the fields a word can match, heaviest first. Built once. */
const INDEX = new WeakMap<Product, Field[]>();

function fieldsOf(p: Product): Field[] {
  let f = INDEX.get(p);
  if (!f) {
    f = [
      { words: words(p.title), weight: 6 },
      { words: words(p.kind, p.cat.label, p.cat.id), weight: 4 },
      { words: words(...p.tags.flatMap((t) => [t.id, t.label])), weight: 3 },
      { words: words(p.material, p.finish, p.blurb), weight: 1.5 },
      { words: words(p.desc, p.alt), weight: 0.5 },
    ];
    INDEX.set(p, f);
  }
  return f;
}

/** Without a plural "s": "lamps" is "lamp". Matching is by prefix, so that finds both. */
const singular = (w: string) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);

/** What a word may be matched as: each entry is one word, or a name of several. */
type Alternatives = string[][];

/** The categories and tags the pieces carry, by each of their search words. */
const TERMS = new WeakMap<Product[], Map<string, Term[]>>();

function termsByWord(products: Product[]): Map<string, Term[]> {
  let byWord = TERMS.get(products);
  if (!byWord) {
    byWord = new Map();
    const seen = new Set<string>();
    for (const p of products) {
      for (const [kind, t] of [["cat", p.cat] as const, ...p.tags.map((t) => ["tag", t] as const)]) {
        if (seen.has(`${kind}:${t.id}`)) continue;
        seen.add(`${kind}:${t.id}`);
        for (const w of t.words) byWord.set(w, [...(byWord.get(w) ?? []), t]);
      }
    }
    TERMS.set(products, byWord);
  }
  return byWord;
}

/** A typed word as itself and without a plural "s". */
const forms = (token: string) => [...new Set([token, singular(token)])];

function tokens(q: string): string[] {
  return normalize(q).split(" ").filter(Boolean).slice(0, 8);
}

/** A typed word, plus the name and address of every category or tag it stands for. */
function alternatives(token: string, byWord: Map<string, Term[]>): Alternatives {
  const out: Alternatives = [];
  for (const w of forms(token)) {
    out.push([w]);
    const other = OTHER_WORDS.get(w);
    if (other) out.push([other]);
    for (const t of byWord.get(w) ?? []) {
      out.push(words(t.id).map(singular), words(t.label).map(singular));
    }
  }
  return out.filter((name) => name.length > 0);
}

/** How well one field holds a word, or every word of a name: 0 if it does not. */
function fieldScore(field: Field, name: string[]): number {
  let whole = true;
  for (const a of name) {
    if (!field.words.some((w) => w.startsWith(a))) return 0;
    whole &&= field.words.includes(a);
  }
  // a whole-word hit counts a little more than a prefix
  return field.weight * (whole ? 1.25 : 1);
}

/** Score of one product for the query, or 0 if any word is missing. */
function score(p: Product, query: Alternatives[]): number {
  let total = 0;
  for (const alts of query) {
    let best = 0;
    for (const field of fieldsOf(p)) {
      for (const name of alts) best = Math.max(best, fieldScore(field, name));
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

/** Products matching every word of `q`, best first. An empty query returns them all. */
export function searchProducts(products: Product[], q: string | undefined): Product[] {
  const typed = tokens(q ?? "");
  if (!typed.length) return products;
  const byWord = termsByWord(products);
  const query = typed.map((t) => alternatives(t, byWord));
  return products
    .map((p, i) => ({ p, i, s: score(p, query) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.p);
}

/** Categories whose name or search words match the query, for the suggestions list. */
export function searchCategories(q: string, categories: Term[]): Term[] {
  const typed = tokens(q);
  if (!typed.length) return [];
  return categories.filter((c) => {
    const name = words(c.label, c.id);
    return typed.every((token) =>
      forms(token).some((f) => c.words.includes(f) || name.some((w) => w.startsWith(f))),
    );
  });
}
