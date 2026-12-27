import type { Metadata } from "next";
import { ProductSheetProvider } from "@/components/product-sheet-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileBar } from "@/components/layout/mobile-bar";
import { Hero } from "@/components/sections/hero";
import { SpoolStrip } from "@/components/sections/spool-strip";
import { Shelf } from "@/components/sections/shelf";
import { CustomBand } from "@/components/sections/custom-band";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Faq } from "@/components/sections/faq";
import { Closing } from "@/components/sections/closing";
import { lowestPrice } from "@/lib/catalog";
import { getAllProducts, getHeroPieces } from "@/lib/catalog-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // The hero's colours also run through the spool strip and the steps. Cached
  // (lib/catalog-data.ts), so this is part of the prerendered page.
  const [pieces, products] = await Promise.all([getHeroPieces(), getAllProducts()]);
  const accents = pieces.map((p) => p.accent);
  return (
    <ProductSheetProvider>
      <a
        className="absolute top-[-80px] left-3 z-100 rounded-md bg-ink px-4 py-3 font-semibold text-bg no-underline focus-visible:top-[calc(12px+env(safe-area-inset-top,0px))]"
        href="#shelf"
      >
        Skip to the shelf
      </a>
      <SiteHeader />
      <main id="top">
        <Hero />
        <SpoolStrip accents={accents} priceFrom={lowestPrice(products)} />
        <Shelf />
        <HowItWorks accents={accents} />
        <CustomBand />
        <Faq />
        <Closing />
      </main>
      <SiteFooter />
      <MobileBar />
    </ProductSheetProvider>
  );
}
