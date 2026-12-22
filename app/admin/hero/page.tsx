import { Suspense } from "react";
import { listAdminHeroSlides } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { HeroSlideEditor } from "@/components/admin/hero-slide-editor";

/**
 * /admin/hero — the slicer's six slides. Each slide's photo can be replaced, with
 * the piece's box and the backdrop; nothing else. No slide can be added, removed or
 * moved: the six and their order are fixed (the database refuses a seventh).
 */
export default function AdminHeroPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Hero"
        title="The six pieces on the build plate."
        lede="Replace a slide's wide photo, then place the box on the piece so the slicer's cut line and ruler land on it, and match the backdrop to the photo's edge. The six pieces and their order stay as they are."
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the slides…</p>}>
        <Slides />
      </Suspense>
    </>
  );
}

async function Slides() {
  const slides = await listAdminHeroSlides();
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {slides.map((s) => (
        <HeroSlideEditor
          key={s.position}
          slide={{
            position: s.position,
            img: s.img,
            imageId: s.imageId,
            bg: s.bg,
            box: { top: s.boxTop, bottom: s.boxBottom, left: s.boxLeft, right: s.boxRight },
            product: s.product,
          }}
        />
      ))}
    </div>
  );
}
