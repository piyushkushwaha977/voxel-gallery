import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { ThemeProvider } from "@/components/theme-provider";
import { IconSprite } from "@/components/icons";
import { Toaster } from "@/components/ui/sonner";
import { CatalogProvider } from "@/components/catalog-provider";
import { ContactProvider } from "@/components/contact-provider";
import { getAllProducts, getShopLists } from "@/lib/catalog-data";
import { fontVariables } from "@/lib/fonts";
import { getWhatsappNumber } from "@/lib/settings-data";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

/**
 * What every page starts from. `openGraph` and `twitter` are for shared links: each page
 * fills in its own title and description, and the picture is app/opengraph-image.jpg
 * unless a page names another (a product shows its photo).
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Voxel-Studio",
  description:
    "3D-printed action figures, miniatures, frames, lamps and desk pieces, finished by hand.",
  openGraph: { siteName: "Voxel", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * What client components read from the database: the products with their categories,
 * tags and shortcuts (search, shelf, sheet) and the WhatsApp number. Cached queries, so
 * they are part of the prerendered shell and cost no request per page view.
 */
async function ShopData({ children }: { children: React.ReactNode }) {
  const [products, lists, whatsapp] = await Promise.all([
    getAllProducts(),
    getShopLists(),
    getWhatsappNumber(),
  ]);
  return (
    <ContactProvider whatsapp={whatsapp}>
      <CatalogProvider products={products} lists={lists}>
        {children}
      </CatalogProvider>
    </ContactProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={fontVariables}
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
