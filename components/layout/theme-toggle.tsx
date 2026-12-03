"use client";

import { useTheme } from "next-themes";
import { useIsHydrated, usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Icon } from "@/components/icons";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const reduced = usePrefersReducedMotion();
  /* The resolved theme is only known on the client, so the label settles after hydration. */
  const hydrated = useIsHydrated();

  const dark = hydrated && resolvedTheme === "dark";
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      className="inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line-2 bg-transparent p-0 text-ink transition-[border-color,background-color] duration-150 hover:border-ink hover:bg-bg-2 max-xs:size-10.5"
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
      {/* Which icon shows follows data-theme through the dark: variant, so it is
          already correct on the first paint rather than waiting for hydration. */}
      <Icon name="i-moon" className="size-5 dark:hidden" />
      <Icon name="i-sun" className="hidden size-5 dark:block" />
    </button>
  );
}
