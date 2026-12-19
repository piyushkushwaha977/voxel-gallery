import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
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
        {/* Clerk's shadcn theme reads --card, --primary, --ring and the rest, which
            globals.css maps onto the site's tokens, so its forms follow both themes.
            cssLayerName puts Clerk's injected styles in the `clerk` layer, ordered before
            `utilities` at the top of globals.css; unlayered, they beat every utility. */}
        <ClerkProvider appearance={{ theme: shadcn, cssLayerName: "clerk" }}>
          <ThemeProvider>
            {children}
            <IconSprite />
            <Toaster />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
