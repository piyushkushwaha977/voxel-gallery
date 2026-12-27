/** Rupees, no paise: 3499 -> "₹3,499". */
const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Indian digit grouping: 3600 -> "3,600". */
const num = new Intl.NumberFormat("en-IN");

export function formatPrice(value: number): string {
  return inr.format(value);
}

export function formatNumber(value: number): string {
  return num.format(value);
}

/** Bytes as people say them: 182850000 -> "182.9 MB". Cloudinary counts in thousands too. */
export function formatBytes(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.ceil(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

/** Minutes as print time: 860 -> "14 h 20 m", 45 -> "45 m". */
export function formatTime(minutes: number): string {
  const m = Math.round(minutes);
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? `${h} h ${String(r).padStart(2, "0")} m` : `${r} m`;
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * A wa.me link carrying a pre-filled message. `number` is country code first, digits
 * only: getContact() on the server; client components use useWaLink() instead.
 */
export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** The shop's profile: has a Message button, and works on desktop where ig.me links do not. */
export function instagramUrl(name: string): string {
  return `https://www.instagram.com/${name}/`;
}

/**
 * ig.me/m/<name> opens a DM in the Instagram app, but Meta says those links do not
 * work on Instagram's website, so pointer-and-keyboard visitors get the profile page.
 * ig.me also cannot pre-fill text, which is why the product sheet copies the message
 * instead of passing it along.
 */
export function instagramDmUrl(name: string, isTouch: boolean): string {
  return isTouch ? `https://ig.me/m/${name}` : instagramUrl(name);
}
