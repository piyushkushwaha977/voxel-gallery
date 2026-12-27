/**
 * Standing copy, link lists and storage keys.
 * The contact details are not here: the admin edits the WhatsApp number, the email
 * address and the Instagram name at /admin/settings, and they are read through
 * getContact() (lib/settings-data.ts, server) or useContact() (client components).
 */
export const GENERAL_MSG = "Hi! I found Voxel and I'd like to ask about a product.";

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
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export const LOGIN_HREF = "/login";

export const FOOTER = {
  copyright: "© 2026 Voxel · 3D prints, finished by hand",
} as const;

/** Studio specs strip under the hero. The price is lowestPrice() of what is on the shelf. */
export const studioSpecs = (priceFrom: string) => [
  { term: "Finest layer", value: "0.05 mm" },
  { term: "Materials", value: "PLA, PETG, resin" },
  { term: "Finishes", value: "Raw, primed, painted" },
  { term: "Sizes", value: "5 to 40 cm" },
  { term: "Prices", value: `From ${priceFrom}` },
  { term: "Made in", value: "India" },
];

export const LIKE_STORAGE_KEY = "voxel-likes";
export const THEME_STORAGE_KEY = "voxel-theme";
export const RECENT_SEARCH_KEY = "voxel-recent-searches";
export const EXPLORE_VIEW_KEY = "voxel-explore-view";
