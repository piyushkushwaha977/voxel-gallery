/**
 * Single source of truth for contact details and standing copy.
 * These values are carried over verbatim from the original Voxel site, where the
 * Instagram handle in particular is a sample: it contains a hyphen, which Instagram
 * does not allow, so the DM link cannot reach a real account until a real handle
 * replaces it. Swap the three CONTACT fields and the whole site follows.
 */
export const CONTACT = {
  /** WhatsApp number with the 91 country code and no plus sign. */
  whatsapp: "916260977854",
  email: "madebyvoxel@gmail.com",
  instagram: "voxel-sample",
} as const;

/** Profile page: has a Message button, and works on desktop where ig.me links do not. */
export const IG_PROFILE = `https://www.instagram.com/${CONTACT.instagram}/`;

/**
 * ig.me/m/<handle> opens a DM in the Instagram app, but Meta says those links do not
 * work on Instagram's website, so pointer-and-keyboard visitors get the profile page.
 * ig.me also cannot pre-fill text, which is why the product sheet copies the message
 * instead of passing it along.
 */
export function instagramDmUrl(isTouch: boolean): string {
  return isTouch ? `https://ig.me/m/${CONTACT.instagram}` : IG_PROFILE;
}

export const GENERAL_MSG = "Hi! I found Voxel and I'd like to ask about an order.";

/*
 * Rooted at "/" so they work from every page: on the home page "/#shelf" only
 * scrolls, from /explore it goes home and then scrolls.
 *
 * The header carries only the two ways into the pieces; the home page's other
 * sections are one scroll away there, and the footer still links every one.
 */
export const NAV_ITEMS = [
  { href: "/explore", label: "Explore" },
  { href: "/#shelf", label: "Shelf" },
] as const;

export const FOOTER_LINKS = [
  ...NAV_ITEMS,
  { href: "/#custom", label: "Custom builds" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const LOGIN_HREF = "/login";

export const FOOTER = {
  copyright: "© 2026 Voxel · 3D prints, finished by hand",
  disclaimer:
    "Design preview. Products, prices, likes and the Instagram link are samples.",
} as const;

/** Studio specs strip under the hero. */
export const STUDIO_SPECS = [
  { term: "Finest layer", value: "0.05 mm" },
  { term: "Materials", value: "PLA, PETG, resin" },
  { term: "Finishes", value: "Raw, primed, painted" },
  { term: "Sizes", value: "5 to 40 cm" },
  { term: "Prices", value: "From ₹449" },
  { term: "Made in", value: "India" },
] as const;

export const LIKE_STORAGE_KEY = "voxel-likes";
export const THEME_STORAGE_KEY = "voxel-theme";
export const RECENT_SEARCH_KEY = "voxel-recent-searches";
export const EXPLORE_VIEW_KEY = "voxel-explore-view";
