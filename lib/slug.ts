/** "Fire-Breath Dragon Lamp" → "fire-breath-dragon-lamp": a name as an address. */
export function slugify(name: string, max = 80): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, max)
    .replace(/^-+|-+$/g, "");
}
