import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { IconSprite } from "@/components/icons";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

/*
 * Both faces are loaded with their width axis, not just weight: the design sets them
 * apart by width (display 106%, mono 87.5%), which the font-* utilities apply through
 * font-variation-settings. See the faces block in globals.css.
 */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const martianMono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Voxel Landing Page",
  description:
    "3D-printed action figures, miniatures, frames, lamps and desk pieces, finished by hand.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${martianMono.variable}`}
    >
      <body>
        <ThemeProvider>
          {children}
          <IconSprite />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
