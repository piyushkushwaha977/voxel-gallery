import { cn } from "@/lib/utils";

export type IconName =
  | "i-wa"
  | "i-ig"
  | "i-sun"
  | "i-moon"
  | "i-pause"
  | "i-play"
  | "i-arrow"
  | "i-down"
  | "i-updown"
  | "i-close"
  | "i-heart"
  | "i-search"
  | "i-filter"
  | "i-grid"
  | "i-rows"
  | "i-clock"
  | "i-compass"
  | "i-shelf"
  | "i-user"
  | "i-contrast"
  | "i-photo"
  | "i-sliders"
  | "i-storage"
  | "i-plus"
  | "i-trash";

/** Renders one icon from the sprite below. */
export function Icon({
  name,
  className,
  style,
}: {
  name: IconName;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      /* 20px unless the caller says otherwise; containers that size their own
         icons (buttons, chips) do it with a descendant utility, which outranks
         this because it is the more specific selector. */
      className={cn("size-5 shrink-0", className)}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={style}
    >
      <use href={`#${name}`} />
    </svg>
  );
}

/** Mounted once per document so every <use> above resolves. */
export function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="i-wa" viewBox="0 0 24 24">
        <path
          d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.7 7.5c.3-.3.8-.2 1 .2l.9 1.9c.1.3 0 .6-.2.8l-.6.6c.6 1.3 1.6 2.3 2.9 2.9l.6-.6c.2-.2.5-.3.8-.2l1.9.9c.4.2.5.7.2 1l-.7.8c-.5.5-1.2.7-1.9.5-2.6-.8-4.6-2.8-5.4-5.4-.2-.7 0-1.4.5-1.9l.6-.5Z"
          fill="currentColor"
        />
      </symbol>
      <symbol id="i-ig" viewBox="0 0 24 24">
        <rect
          x="3.2"
          y="3.2"
          width="17.6"
          height="17.6"
          rx="5.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="4.1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
      </symbol>
      <symbol id="i-sun" viewBox="0 0 24 24">
        <circle
          cx="12"
          cy="12"
          r="4.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="i-moon" viewBox="0 0 24 24">
        <path
          d="M20 14.7A8.3 8.3 0 0 1 9.3 4a8.3 8.3 0 1 0 10.7 10.7Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-pause" viewBox="0 0 24 24">
        <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor" />
      </symbol>
      <symbol id="i-play" viewBox="0 0 24 24">
        <path d="M7.5 4.8v14.4L19 12z" fill="currentColor" />
      </symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24">
        <path
          d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-down" viewBox="0 0 24 24">
        <path
          d="M12 4.5v14M6.5 13l5.5 5.5 5.5-5.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-updown" viewBox="0 0 24 24">
        <path
          d="M12 3v18M7.5 7.5 12 3l4.5 4.5M7.5 16.5 12 21l4.5-4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="i-close" viewBox="0 0 24 24">
        <path
          d="M6 6l12 12M18 6 6 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="i-heart" viewBox="0 0 24 24">
        <path d="M12 20.3s-7.6-4.6-7.6-10.2A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.6 2.7c0 5.6-7.6 10.2-7.6 10.2Z" />
      </symbol>
      <symbol id="i-search" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.2" />
          <path d="m15.2 15.2 4.8 4.8" />
        </g>
      </symbol>
      <symbol id="i-filter" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="9" cy="17" r="2" />
        </g>
      </symbol>
      <symbol id="i-grid" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
        </g>
      </symbol>
      <symbol id="i-rows" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="16" height="6.5" rx="1.2" />
        </g>
      </symbol>
      <symbol id="i-clock" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.5V12l3 2" />
        </g>
      </symbol>
      <symbol id="i-compass" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.4" />
          <path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z" />
        </g>
      </symbol>
      <symbol id="i-shelf" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.6 18.4h16.8M6.8 18.4v2.4M17.2 18.4v2.4" />
          <rect x="5.4" y="5" width="4.6" height="13.4" rx="1" />
          <circle cx="15.4" cy="14.4" r="4" />
        </g>
      </symbol>
      <symbol id="i-user" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="8.4" r="3.8" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
        </g>
      </symbol>
      <symbol id="i-photo" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.8" y="5" width="16.4" height="14" rx="1.6" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m4.4 17 4.4-3.8 3 2.4 3.4-3.6 4.6 4.4" />
        </g>
      </symbol>
      <symbol id="i-sliders" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6.5h8M17 6.5h3M4 12h2.5M11.5 12H20M4 17.5h9M18 17.5h2" />
          <circle cx="14.5" cy="6.5" r="2.3" />
          <circle cx="9" cy="12" r="2.3" />
          <circle cx="15.5" cy="17.5" r="2.3" />
        </g>
      </symbol>
      <symbol id="i-storage" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4.8" width="16" height="4.4" rx="1.2" />
          <path d="M5.6 9.2v8.4a1.6 1.6 0 0 0 1.6 1.6h9.6a1.6 1.6 0 0 0 1.6-1.6V9.2M10 13h4" />
        </g>
      </symbol>
      <symbol id="i-plus" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12h14" />
        </g>
      </symbol>
      <symbol id="i-trash" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 11v5M13.8 11v5" />
        </g>
      </symbol>
      <symbol id="i-contrast" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 3.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor" />
      </symbol>
    </svg>
  );
}
