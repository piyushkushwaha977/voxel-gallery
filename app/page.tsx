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

export default function Home() {
  return (
    <ProductSheetProvider>
      <a className="skip" href="#shelf">
        Skip to the shelf
      </a>
      <SiteHeader />
      <main id="top">
        <Hero />
        <SpoolStrip />
        <Shelf />
        <CustomBand />
        <HowItWorks />
        <Faq />
        <Closing />
      </main>
      <SiteFooter />
      <MobileBar />
    </ProductSheetProvider>
  );
}
