import type { Box, CategoryId, TagId } from "../lib/products";

/**
 * The six pieces the shop opened with, for prisma/seed.ts. The app never imports
 * this file: it reads products from the database (lib/catalog-data.ts).
 *
 * Order is both the shelf's order and the hero's rotation, and it is deliberate: the
 * two low-chroma pieces (atlas, rescue) never sit next to each other, so the page
 * never goes grey for two turns running, and the two oranges are kept apart.
 *
 * `sq` is the piece's box in the square photo (the ruler, on every page); `wide` is
 * its box in the 4:3 photo, which only the hero uses and which becomes the piece's
 * HeroSlide. `bg` is sampled from the photo's edge and seeds both.
 */
export type SeedProduct = {
  /** The slug. */
  id: string;
  no: string;
  title: string;
  cat: CategoryId;
  kind: string;
  price: number;
  likes: number;
  tags: TagId[];
  blurb: string;
  desc: string;
  alt: string;
  /** Basename of the image set in /public/img. */
  img: string;
  photos?: { file: string; alt: string }[];
  video?: { file: string; alt: string; poster?: string };
  bg: string;
  accent: string;
  sq: Box;
  wide: Box;
  h: number;
  base: string;
  material: string;
  layer: number;
  mins: number;
  used: string;
  finish: string;
  lead: string;
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    id: "chainsaw-figure",
    no: "004",
    title: "Chainsaw Hero Figure",
    cat: "figures",
    kind: "Action figure",
    price: 3499,
    likes: 151,
    tags: ["anime", "painted"],
    blurb:
      "Collector figure with sharp blade detail and weathered paint, on a round display base.",
    desc: "Printed in resin at 0.05 mm, so the blade teeth stay sharp and the face reads clearly from across a room. Primed, painted by hand in layered acrylics and sealed with a satin varnish.",
    alt: "Painted figure of a chainsaw-headed hero in a white shirt, standing on a round black base",
    img: "chainsaw-figure",
    photos: [
      { file: "resin-printer", alt: "Resin printer build plate lifting a pale grey figure out of the vat on its supports" },
      { file: "hand-painting", alt: "Two hands painting a tiny figure with a fine brush" },
      { file: "paints-brushes", alt: "Paint brushes and dabs of red, green and brown acrylic on a white plate" },
    ],
    video: { file: "print-neon", alt: "A nozzle tracing a part under purple light", poster: "print-neon-poster" },
    bg: "#070c10",
    accent: "#f2762b",
    sq: { top: 7.14, bottom: 89.96, left: 22.54, right: 77.34 },
    wide: { top: 7.14, bottom: 89.96, left: 28.5, right: 69.42 },
    h: 180,
    base: "Ø 80 mm round base",
    material: "Resin",
    layer: 0.05,
    mins: 860,
    used: "210 ml resin",
    finish: "Hand-painted, satin varnish",
    lead: "10 to 14 days",
  },
  {
    id: "atlas-stand",
    no: "006",
    title: "Atlas Controller Stand",
    cat: "desk",
    kind: "Desk piece",
    price: 2299,
    likes: 58,
    tags: ["original", "functional"],
    blurb:
      "The titan Atlas holding up your controller. Fits PS5 and Xbox controllers.",
    desc: "A classical statue that earns its place on a desk. Printed in marble-effect PLA, lightly sanded and left unpainted so the stone texture shows. Felt pads underneath stop it sliding.",
    alt: "White marble-effect statue of Atlas kneeling and holding a game controller on his shoulders",
    img: "atlas-stand",
    photos: [
      { file: "print-bed", alt: "Filament printer nozzle laying down orange parts on the print bed" },
      { file: "metal-figures", alt: "Small cast-metal figurines on a carved stand, lit warm against a dark room" },
    ],
    video: { file: "print-industrial", alt: "A printer's twin nozzles building a red part layer by layer", poster: "print-industrial-poster" },
    bg: "#03070b",
    accent: "#8aa9cc",
    sq: { top: 12.17, bottom: 92.52, left: 25.67, right: 74.22 },
    wide: { top: 12.17, bottom: 92.52, left: 31.5, right: 67.75 },
    h: 200,
    base: "120 × 110 mm",
    material: "Marble-effect PLA",
    layer: 0.12,
    mins: 1000,
    used: "290 g filament",
    finish: "Sanded, unpainted",
    lead: "5 to 7 days",
  },
  {
    id: "dragon-lamp",
    no: "005",
    title: "Fire-Breath Dragon Lamp",
    cat: "lamps",
    kind: "Lamp",
    price: 3999,
    likes: 77,
    tags: ["fantasy", "functional"],
    blurb:
      "A winged dragon perched on a glowing flame column, with a warm LED inside.",
    desc: "The flame is printed in translucent PETG so the LED glows through every lick of fire. The dragon is charcoal PLA, dry-brushed to pick out the scales. It runs off any USB-C phone charger.",
    alt: "Charcoal dragon with spread wings above a glowing orange flame column",
    img: "dragon-lamp",
    photos: [
      { file: "print-bed", alt: "Filament printer nozzle laying down orange parts on the print bed" },
      { file: "paints-brushes", alt: "Paint brushes and dabs of red, green and brown acrylic on a white plate" },
    ],
    video: { file: "print-carriage", alt: "Close-up of a printer carriage and fan sliding along its rails", poster: "print-carriage-poster" },
    bg: "#090d10",
    accent: "#f59a1b",
    sq: { top: 7.14, bottom: 95.65, left: 9.82, right: 90.29 },
    wide: { top: 7.14, bottom: 95.65, left: 19.67, right: 79.75 },
    h: 260,
    base: "Ø 110 mm round base",
    material: "PLA and translucent PETG",
    layer: 0.12,
    mins: 1320,
    used: "380 g filament",
    finish: "Dry-brushed, warm LED",
    lead: "7 to 9 days",
  },
  {
    id: "rescue-diorama",
    no: "002",
    title: "Ladder Rescue Diorama",
    cat: "minis",
    kind: "Miniature",
    price: 2999,
    likes: 46,
    tags: ["original", "gift"],
    blurb:
      "Three firefighters climbing a ledge, sized to sit on the edge of a shelf.",
    desc: "Designed to hang over the edge of a shelf, so the climber looks like he is scaling your bookcase. Printed in resin for crisp ladder rungs and hose detail, then primed in a single ivory tone.",
    alt: "Ivory miniature of three firefighters climbing a ladder over the edge of a black box",
    img: "rescue-diorama",
    photos: [
      { file: "resin-printer", alt: "Resin printer build plate lifting a pale grey figure out of the vat on its supports" },
      { file: "hand-painting", alt: "Two hands painting a tiny figure with a fine brush" },
      { file: "metal-figures", alt: "Small cast-metal figurines on a carved stand, lit warm against a dark room" },
    ],
    video: { file: "print-nozzle", alt: "An orange print head moving over a textured build plate", poster: "print-nozzle-poster" },
    bg: "#05080d",
    accent: "#c9a86a",
    sq: { top: 11.05, bottom: 92.08, left: 15.29, right: 84.71 },
    wide: { top: 11.05, bottom: 92.08, left: 25, right: 76.83 },
    h: 160,
    base: "140 × 100 mm",
    material: "Resin",
    layer: 0.05,
    mins: 540,
    used: "180 ml resin",
    finish: "Primed ivory, matte",
    lead: "6 to 8 days",
  },
  {
    id: "impact-frame",
    no: "001",
    title: "Impact Relief Frame",
    cat: "frames",
    kind: "Wall frame",
    price: 4499,
    likes: 214,
    tags: ["anime", "painted"],
    blurb:
      "A punch that bursts out of the frame, with layered smoke and cracked stone in deep relief.",
    desc: "Built like a shadow box: the background, smoke, stone and fighter are printed as separate layers and stacked up to 60 mm deep, then painted by hand. It hangs on a single nail.",
    alt: "Wall frame with a painted anime fighter punching out through smoke and cracked stone",
    img: "impact-frame",
    photos: [
      { file: "print-bed", alt: "Filament printer nozzle laying down orange parts on the print bed" },
      { file: "resin-printer", alt: "Resin printer build plate lifting a pale grey figure out of the vat on its supports" },
    ],
    video: { file: "print-industrial", alt: "A printer's twin nozzles building a red part layer by layer", poster: "print-industrial-poster" },
    bg: "#07080a",
    accent: "#d9483a",
    sq: { top: 1.34, bottom: 94.75, left: 17.41, right: 82.7 },
    wide: { top: 1.34, bottom: 94.75, left: 27.33, right: 76.08 },
    h: 320,
    base: "240 × 60 mm, wall mounted",
    material: "PLA",
    layer: 0.08,
    mins: 1900,
    used: "410 g filament",
    finish: "Hand-painted, matte varnish",
    lead: "12 to 15 days",
  },
  {
    id: "night-dragon-keychain",
    no: "003",
    title: "Night Dragon Keychain",
    cat: "keychains",
    kind: "Keychain",
    price: 449,
    likes: 93,
    tags: ["fantasy", "gift"],
    blurb:
      "A pocket dragon with a jointed tail that really moves. Printed in one piece.",
    desc: "Printed in place, so the tail links come off the printer already connected and moving. Matte black PLA with hand-painted green eyes and a steel key ring.",
    alt: "Black dragon keychain with green eyes, spread wings and a jointed tail",
    img: "night-dragon-keychain",
    photos: [
      { file: "print-bed", alt: "Filament printer nozzle laying down orange parts on the print bed" },
      { file: "hand-painting", alt: "Two hands painting a tiny figure with a fine brush" },
    ],
    video: { file: "print-carriage", alt: "Close-up of a printer carriage and fan sliding along its rails", poster: "print-carriage-poster" },
    bg: "#080b10",
    accent: "#3fd68a",
    sq: { top: 7.03, bottom: 89.51, left: 8.93, right: 90.96 },
    wide: { top: 7.03, bottom: 89.51, left: 17.67, right: 78.92 },
    h: 70,
    base: "90 mm wingspan",
    material: "Matte PLA",
    layer: 0.12,
    mins: 130,
    used: "14 g filament",
    finish: "Painted eyes, steel ring",
    lead: "2 to 3 days",
  },
];
