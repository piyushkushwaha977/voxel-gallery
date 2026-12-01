"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { THEME_STORAGE_KEY } from "@/lib/site-config";

/**
 * The theme follows the device until the visitor picks one, which is then kept.
 * next-themes writes the resolved value to data-theme, which is what globals.css
 * and shadcn's dark: variant both key off.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      storageKey={THEME_STORAGE_KEY}
    >
      {/* reducedMotion="user" drops the transforms for visitors who ask for that */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </NextThemesProvider>
  );
}
