"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Styled as the original's toast: a single ink-coloured pill centred near the top,
 * which is where the copy-to-clipboard confirmations appear.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={(resolvedTheme ?? "system") as ToasterProps["theme"]}
      position="top-center"
      offset={80}
      style={
        {
          "--normal-bg": "var(--ink)",
          "--normal-text": "var(--bg)",
          "--normal-border": "transparent",
          "--border-radius": "8px",
          "--font-family": "var(--font-body)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
