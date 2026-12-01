"use client";

import { useTheme } from "next-themes";
import { useIsHydrated, usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const reduced = usePrefersReducedMotion();
  /* The resolved theme is only known on the client, so the icon settles after hydration. */
  const hydrated = useIsHydrated();

  const dark = hydrated && resolvedTheme === "dark";
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      className={dark ? "theme-btn is-dark" : "theme-btn"}
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = dark ? "light" : "dark";
        const apply = () => setTheme(next);
        /* cross-fades the whole page where the browser supports it */
        if (!reduced && "startViewTransition" in document) {
          (
            document as Document & {
              startViewTransition: (cb: () => void) => void;
            }
          ).startViewTransition(apply);
        } else {
          apply();
        }
      }}
    >
      <Icon name="i-moon" className="t-moon" />
      <Icon name="i-sun" className="t-sun" />
    </button>
  );
}
