import { GENERAL_MSG } from "@/lib/site-config";
import { waLink } from "@/lib/format";
import { Icon } from "@/components/icons";
import { Spotlight } from "@/components/aceternity/spotlight";
import { HeroSlicer } from "@/components/slicer/hero-slicer";

/**
 * The hero's entrance is a CSS animation rather than a Framer Motion one on purpose:
 * the headline is the largest paint on the page, so it has to come up on the first
 * frame instead of waiting for hydration. Framer Motion drives the scroll reveals
 * further down, and the slicer beside this copy is where the real animation lives.
 *
 * `--i` staggers each line; the keyframes sit in globals.css behind a
 * prefers-reduced-motion guard, so the copy is simply there for anyone who asks for
 * less movement.
 */
function step(i: number): React.CSSProperties {
  return { "--i": i } as React.CSSProperties;
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* sits over the cutting-mat grid that .hero::before draws */}
      <Spotlight />
      <div className="wrap">
        <p className="hero-eyebrow eyebrow hero-in" style={step(0)}>
          <span className="live-dot" aria-hidden="true" />
          Taking custom orders · Made in India
        </p>

        <h1 className="hero-title" id="hero-title">
          <span className="ln ln-1 hero-in" style={step(1)}>
            Printed <span className="layered">layer by layer.</span>
          </span>
          <span className="ln ln-2 hero-in" style={step(2)}>
            Finished by hand.
          </span>
        </h1>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-lede hero-in" style={step(3)}>
              Action figures, miniatures, wall frames, lamps and desk pieces. Pick one
              from the shelf, or send me a photo and I&apos;ll make one for you.
            </p>
            <div className="hero-ctas hero-in" id="hero-ctas" style={step(4)}>
              <a
                className="btn btn-primary"
                href={waLink(GENERAL_MSG)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="i-wa" />
                Ask on WhatsApp
              </a>
              <a className="btn btn-ghost" href="#shelf">
                See the shelf
                <Icon name="i-down" />
              </a>
            </div>
            <p className="hero-note hero-in" style={step(5)}>
              Prices from ₹449 · Most pieces ready in 1 to 2 weeks
            </p>
          </div>

          <HeroSlicer />
        </div>
      </div>
    </section>
  );
}
