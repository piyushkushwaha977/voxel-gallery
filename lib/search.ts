import { CATS, TAGS, type CategoryId, type Product } from "./products";

/**
 * Search over the catalogue, shared by the header's search box and /explore?q=.
 *
 * It is deliberately small: words are matched by prefix ("drag" finds "dragon"),
 * accents and case are ignored, a trailing plural "s" is forgiven, and a few
 * everyday words are mapped onto the catalogue's own ("present" finds gift-ready
 * pieces, "light" finds lamps). Every word typed has to match somewhere, so each one
 * narrows the list; the score only orders what is left.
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

/** Everyday words a visitor might type, pointed at words the catalogue uses. */
const SYNONYMS: Record<string, string[]> = {
  present: ["gift"],
  birthday: ["gift"],
  anniversary: ["gift"],
  light: ["lamp", "led"],
  glow: ["lamp", "led"],
  statue: ["figure", "statue"],
  toy: ["figure"],
  doll: ["figure"],
  collectible: ["figure", "collector"],
  key: ["keychain"],
  keyring: ["keychain"],
  bag: ["keychain"],
  photo: ["frame"],
  picture: ["frame"],
  wall: ["frame"],
  poster: ["frame"],
  mini: ["miniature"],
  scene: ["diorama"],
  office: ["desk"],
  gaming: ["controller"],
  gamer: ["controller"],
  manga: ["anime"],
  paint: ["painted"],
  handmade: ["painted"],
};

type Field = { words: string[]; weight: number };

function words(...parts: (string | undefined)[]): string[] {
  return normalize(parts.filter(Boolean).join(" ")).split(" ").filter(Boolean);
}

const catLabel = (id: CategoryId) => CATS.find((c) => c.id === id)?.label ?? id;
const tagText = (p: Product) =>
  p.tags.map((t) => `${t} ${TAGS.find((x) => x.id === t)?.label ?? ""}`).join(" ");

/** Per product, the fields a word can match, heaviest first. Built once. */
const INDEX = new WeakMap<Product, Field[]>();

function fieldsOf(p: Product): Field[] {
  let f = INDEX.get(p);
  if (!f) {
    f = [
      { words: words(p.title), weight: 6 },
      { words: words(p.kind, catLabel(p.cat), p.cat), weight: 4 },
      { words: words(tagText(p)), weight: 3 },
      { words: words(p.material, p.finish, p.blurb), weight: 1.5 },
      { words: words(p.desc, p.alt), weight: 0.5 },
    ];
    INDEX.set(p, f);
  }
  return f;
}

/** The ways one typed word may appear: itself, without a plural "s", its synonyms. */
function variants(token: string): string[] {
  const out = new Set([token]);
  if (token.length > 3 && token.endsWith("s")) out.add(token.slice(0, -1));
  for (const v of [...out]) for (const syn of SYNONYMS[v] ?? []) out.add(syn);
  return [...out];
}

function tokens(q: string): string[][] {
  return normalize(q).split(" ").filter(Boolean).slice(0, 8).map(variants);
}

/** Score of one product for the query, or 0 if any word is missing. */
function score(p: Product, query: string[][]): number {
  let total = 0;
  for (const alts of query) {
    let best = 0;
    for (const field of fieldsOf(p)) {
      for (const w of field.words) {
        for (const a of alts) {
          if (w.startsWith(a)) {
            // a whole-word hit counts a little more than a prefix
            const s = field.weight * (w === a ? 1.25 : 1);
            if (s > best) best = s;
          }
        }
      }
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

/** Products matching every word of `q`, best first. An empty query returns them all. */
export function searchProducts(products: Product[], q: string | undefined): Product[] {
  const query = tokens(q ?? "");
  if (!query.length) return products;
  return products
    .map((p, i) => ({ p, i, s: score(p, query) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.p);
}

/** Categories whose name matches the query, for the suggestions list. */
export function searchCategories(q: string): { id: CategoryId; label: string }[] {
  const query = tokens(q);
  if (!query.length) return [];
  return CATS.filter((c): c is { id: CategoryId; label: string } => c.id !== "all").filter(
    (c) => {
      const ws = words(c.label, c.id);
      return query.every((alts) => ws.some((w) => alts.some((a) => w.startsWith(a))));
    },
  );
}
