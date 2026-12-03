import { GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { Spotlight } from "@/components/aceternity/spotlight";
import { HeroSlicer } from "@/components/slicer/hero-slicer";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

/**
 * The hero's entrance is a CSS animation rather than a Framer Motion one on purpose:
 * the headline is the largest paint on the page, so it has to come up on the first
 * frame instead of waiting for hydration. Framer Motion drives the scroll reveals
 * further down, and the slicer beside this copy is where the real animation lives.
 *
 * `--i` staggers each line through animate-hero-in; motion-safe keeps the whole
 * entrance off, so the copy is simply there for anyone who asks for
 * less movement.
 */
function step(i: number): React.CSSProperties {
  return { "--i": i } as React.CSSProperties;
}

export function Hero() {
  return (
    <section
      className="art-mat-grid relative isolate pt-[clamp(24px,3vw,44px)] pb-[clamp(48px,6vw,88px)]"
      aria-labelledby="hero-title"
    >
      {/* sits over the cutting-mat grid that art-mat-grid draws on ::before */}
      <Spotlight />
      <div className="wrap">
        <p className="motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)] inline-flex items-center gap-2.5 font-mono text-micro font-medium font-stretch-[87.5%] tracking-[0.09em] text-ink-2 uppercase" style={step(0)}>
          <span
            className="size-2 rounded-full bg-mat-ink shadow-[0_0_0_4px_color-mix(in_srgb,var(--mat-ink)_20%,transparent)]"
            aria-hidden="true"
          />
          Taking custom orders · Made in India
        </p>

        <h1
          className="mt-3.5 font-display text-h1 leading-[0.94] font-extrabold font-stretch-108% tracking-[-0.045em] max-sm:text-[calc((100vw-2*var(--gutter))/8.7)]"
          id="hero-title"
        >
          <span className="block motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)]" style={step(1)}>
            Printed <span className="art-layered-text">layer by layer.</span>
          </span>
          <span
            className="block motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)] wide:pl-[calc((100%-var(--hero-gap))*4/12+var(--hero-gap))]"
            style={step(2)}
          >
            Finished by hand.
          </span>
        </h1>

        {/* grid-template-areas replaced by explicit placement: copy and plate stack in
            column one, the slicer spans both rows of column two. */}
        <div className="mt-[clamp(20px,2.2vw,32px)] grid grid-cols-1 gap-7 wide:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] wide:grid-rows-[auto_1fr] wide:gap-x-hero wide:gap-y-8">
          <div className="flex min-w-0 flex-col gap-5.5 wide:col-start-1 wide:row-start-1">
            <p className="max-w-[36ch] text-lede leading-[1.5] text-ink-2 text-pretty motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)]" style={step(3)}>
              Action figures, miniatures, wall frames, lamps and desk pieces. Pick one
              from the shelf, or send me a photo and I&apos;ll make one for you.
            </p>
            <div className="flex flex-wrap gap-2.5 motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)]" id="hero-ctas" style={step(4)}>
              <a
                className={cn(btn(), "px-4.5 max-sm:flex-auto")}
                href={waLink(GENERAL_MSG)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask on WhatsApp
              </a>
              <a
                className={cn(btn({ variant: "ghost" }), "px-4.5 max-sm:flex-auto")}
                href="#shelf"
              >
                See the shelf
                <Icon name="i-down" />
              </a>
            </div>
            <p className="text-mini text-ink-3 motion-safe:animate-hero-in motion-safe:[animation-delay:calc(var(--i,0)*0.06s)]" style={step(5)}>
              Prices from ₹449 · Most pieces ready in 1 to 2 weeks
            </p>
          </div>

          <HeroSlicer />
        </div>
      </div>
    </section>
  );
}
