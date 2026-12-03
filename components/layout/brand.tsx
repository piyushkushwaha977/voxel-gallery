/**
 * The mark: a stack of isometric voxel faces whose bottom tip picks up the
 * cutting-mat green, followed by the VOXEL wordmark.
 */
export function BrandLogo() {
  return (
    <svg
      className="block h-7 w-[113px] shrink-0 overflow-visible max-xs:h-6 max-xs:w-[97px]"
      viewBox="2 6 153.55 38"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2 6L14 6L18.19 13.55L6.37 13.55Z" fill="currentColor" />
      <path
        d="M41.63 13.55L29.81 13.55L34 6L46 6Z"
        fill="currentColor"
        opacity=".55"
      />
      <path d="M19.64 16.15L23.83 23.7L12.25 23.7L7.88 16.15Z" fill="currentColor" />
      <path
        d="M40.12 16.15L35.75 23.7L24.17 23.7L28.36 16.15Z"
        fill="currentColor"
        opacity=".55"
      />
      <path d="M24 26.3L24 33.85L18.12 33.85L13.75 26.3Z" fill="currentColor" />
      <path
        d="M34.25 26.3L29.88 33.85L24 33.85L24 26.3Z"
        fill="currentColor"
        opacity=".55"
      />
      <path d="M24 36.45L24 44L19.63 36.45Z" className="fill-mat-ink" />
      <path d="M28.37 36.45L24 44L24 36.45Z" className="fill-mat-ink" />
      <path
        d="M56 14L60.52 14L65.62 30.03L70.73 14L75.25 14L68.09 36L63.16 36ZM82.95 14L92.85 14L97.8 18.95L97.8 31.05L92.85 36L82.95 36L78 31.05L78 18.95ZM81.85 21.21L81.85 28.79L85.21 32.15L90.59 32.15L93.95 28.79L93.95 21.21L90.59 17.85L85.21 17.85ZM100.55 14L105.17 14L119.25 36L114.63 36ZM114.63 14L119.25 14L105.17 36L100.55 36ZM122 14L137.95 14L137.95 17.85L125.85 17.85L125.85 32.15L137.95 32.15L137.95 36L122 36ZM127.61 23.08L136.3 23.08L136.3 26.93L127.61 26.93ZM140.7 14L144.55 14L144.55 32.15L155.55 32.15L155.55 36L140.7 36Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Stripe rows are 1.2 tall on a 1.8 pitch, so the letters read as printed layers. */
const STRIPE_COUNT = 23;
const STRIPE_PITCH = 1.8;
const STRIPE_HEIGHT = 1.2;
/** The colour changes 13 rows down, at 56%: ink above, the current piece's colour below. */
const STRIPE_SPLIT = 13;

/**
 * Oversized VOXEL above the footer, filled with print layers rather than a flat colour.
 * The stripes work here where they failed on the old headline purely through scale:
 * ~12px rows read as layers, 1.5px rows alias into shimmer. The lower rows take
 * --stage-accent, deepened toward ink so they hold on the light page, so the page
 * closes on whichever piece the hero last showed.
 */
export function Wordmark() {
  return (
    <p className="mt-[clamp(48px,7vw,96px)]" aria-hidden="true">
      <svg
        className="block aspect-[181/40] h-auto w-full overflow-visible"
        viewBox="0 0 181 40"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id="wm-clip">
            <path d="M0 0L8.22 0L17.5 29.15L26.77 0L35 0L21.98 40L13.02 40ZM49 0L67 0L76 9L76 31L67 40L49 40L40 31L40 9ZM47 13.1L47 26.9L53.1 33L62.9 33L69 26.9L69 13.1L62.9 7L53.1 7ZM81 0L89.4 0L115 40L106.6 40ZM106.6 0L115 0L89.4 40L81 40ZM120 0L149 0L149 7L127 7L127 33L149 33L149 40L120 40ZM130.2 16.5L146 16.5L146 23.5L130.2 23.5ZM154 0L161 0L161 33L181 33L181 40L154 40Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#wm-clip)">
          {Array.from({ length: STRIPE_COUNT }, (_, i) => (
            <rect
              key={i}
              className={
                i < STRIPE_SPLIT
                  ? "fill-ink"
                  : "fill-[color-mix(in_oklab,var(--stage-accent)_82%,var(--ink))]"
              }
              x="0"
              y={(i * STRIPE_PITCH).toFixed(2)}
              width="181"
              height={STRIPE_HEIGHT}
            />
          ))}
        </g>
      </svg>
    </p>
  );
}
