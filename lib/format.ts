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
 * only: getWhatsappNumber() on the server; client components use useWaLink() instead.
 */
export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
