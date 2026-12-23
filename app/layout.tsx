import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { ThemeProvider } from "@/components/theme-provider";
import { IconSprite } from "@/components/icons";
import { Toaster } from "@/components/ui/sonner";
import { CatalogProvider } from "@/components/catalog-provider";
import { ContactProvider } from "@/components/contact-provider";
import { getAllProducts } from "@/lib/catalog-data";
import { getWhatsappNumber } from "@/lib/settings-data";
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
  title: "Voxel-Studio",
  description:
    "3D-printed action figures, miniatures, frames, lamps and desk pieces, finished by hand.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * What client components read from the database: the product list (search, shelf,
 * sheet) and the WhatsApp number. Cached queries, so they are part of the prerendered
 * shell and cost no request per page view.
 */
async function ShopData({ children }: { children: React.ReactNode }) {
  const [products, whatsapp] = await Promise.all([getAllProducts(), getWhatsappNumber()]);
  return (
    <ContactProvider whatsapp={whatsapp}>
      <CatalogProvider products={products}>{children}</CatalogProvider>
    </ContactProvider>
  );
}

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
            <ShopData>{children}</ShopData>
            <IconSprite />
            <Toaster />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
