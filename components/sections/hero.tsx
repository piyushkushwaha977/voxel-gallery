import { GENERAL_MSG } from "@/lib/site-config";
import { lowestPrice } from "@/lib/catalog";
import { waLink } from "@/lib/format";
import { getAllProducts, getHeroPieces } from "@/lib/catalog-data";
import { getContact } from "@/lib/settings-data";
import { Icon } from "@/components/icons";
import { HeroSlicer } from "@/components/slicer/hero-slicer";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * The hero's entrance is a CSS animation rather than a Framer Motion one on purpose:
 * the headline is the largest paint on the page, so it has to come up on the first
 * frame instead of waiting for hydration. This stays a server component; the slicer
 * is the only client island in it.
 *
 * `--i` staggers each line through animate-hero-in; motion-safe keeps the whole
 * entrance off for anyone who asks for less movement.
 *
 * Layout, one grid with explicit placement:
 *   below wide  copy -> vitrine -> plate strip, so the actions come before the piece
 *   wide        vitrine across both columns, then plate strip (7fr) | copy (5fr)
 */
const ENTER =
  "motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*60ms)]";

function step(i: number): React.CSSProperties {
  return { "--i": i } as React.CSSProperties;
}

export async function Hero() {
  // All cached reads (lib/catalog-data.ts, lib/settings-data.ts), prerendered with the page.
  const [pieces, products, { whatsapp }] = await Promise.all([
    getHeroPieces(),
    getAllProducts(),
    getContact(),
  ]);
  return (
    <section
      className="art-mat-grid relative isolate pt-8 pb-section sm:pt-column"
      aria-labelledby="hero-title"
    >
      {/* The piece's colour, washed faintly into the room behind the vitrine. It
          follows --stage-accent, so it turns with the rotation. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-1 h-full bg-[radial-gradient(70%_55%_at_60%_55%,color-mix(in_srgb,var(--stage-accent)_10%,transparent),transparent_72%)] dark:bg-[radial-gradient(70%_55%_at_60%_55%,color-mix(in_srgb,var(--stage-accent)_14%,transparent),transparent_72%)]"
      />
      <div className="wrap">
        {/* the slicer bars' grammar, set before anything else */}
        <p
          className={cn(
            "flex items-center justify-between gap-4 border-b border-line pb-3 font-mono text-micro font-medium text-ink-2 uppercase",
            ENTER,
          )}
          style={step(0)}
        >
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2 rounded-full bg-mat-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--mat-ink)_22%,transparent)]"
              aria-hidden="true"
            />
            Taking custom orders
          </span>
          <span className="text-ink-3 tabular-nums max-sm:hidden">
            Made in India · {products.length} pieces on the plate
          </span>
        </p>

        <h1 className="mt-6 font-display text-h1 sm:mt-8" id="hero-title">
          <span className={cn("block", ENTER)} style={step(1)}>
            Printed{" "}
            {/* a hairline in the piece's colour: the one place the headline turns
                with the rotation, and it is a rule, never the text itself */}
            <span className="whitespace-nowrap underline decoration-(--stage-accent) decoration-[0.06em] underline-offset-[0.14em] [text-decoration-skip-ink:none]">
              layer by layer.
            </span>
          </span>
          <span className={cn("block text-ink-2", ENTER)} style={step(2)}>
            Finished by hand.
          </span>
        </h1>

        <div className="mt-block grid grid-cols-1 gap-8 wide:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] wide:gap-x-column wide:gap-y-6">
          <div
            className="flex min-w-0 flex-col gap-5 wide:col-start-2 wide:row-start-2 wide:border-t wide:border-line wide:pt-5"
          >
            <p
              className={cn("max-w-measure text-lede text-ink-2 text-pretty", ENTER)}
              style={step(3)}
            >
              Action figures, miniatures, wall frames, lamps and desk pieces. Pick one
              from the shelf, or send me a photo and I&apos;ll make one for you.
            </p>
            <div
              className={cn("flex flex-wrap gap-3", ENTER)}
              id="hero-ctas"
              style={step(4)}
            >
              <a
                className={cn(btn(), "max-sm:flex-auto")}
                href={waLink(whatsapp, GENERAL_MSG)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask on WhatsApp
              </a>
              <a
                className={cn(btn({ variant: "ghost" }), "max-sm:flex-auto")}
                href="#shelf"
              >
                See the shelf
                <Icon name="i-down" />
              </a>
            </div>
            <p className={cn("text-mini text-ink-3", ENTER)} style={step(5)}>
              {/* one string: split around the price, the line is spaced a little differently */}
              {`Prices from ${lowestPrice(products)} · Most pieces ready in 1 to 2 weeks`}
            </p>
          </div>

          <HeroSlicer pieces={pieces} />
        </div>
      </div>
    </section>
  );
}
