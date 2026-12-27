import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAdminProduct, listCategoriesAndTags } from "@/lib/admin-data";
import { productHref } from "@/lib/catalog";
import { AdminTitle } from "@/components/admin/admin-title";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { DeleteProduct } from "@/components/admin/delete-product";
import { Icon } from "@/components/icons";
import { AdminLink } from "@/components/admin/unsaved-guard";
import { btn } from "@/lib/button";

/** /admin/products/[slug] — edit one piece, or delete it. */
export default function EditProductPage({ params }: PageProps<"/admin/products/[slug]">) {
  return (
    <Suspense fallback={<p className="text-ui text-ink-3">Loading the piece…</p>}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/products/[slug]">["params"] }) {
  const { slug } = await params;
  const [product, lists] = await Promise.all([getAdminProduct(slug), listCategoriesAndTags()]);
  if (!product) notFound();

  const initial: ProductFormValues = {
    slug: product.slug,
    title: product.title,
    category: product.categoryId,
    kind: product.kind,
    price: product.price,
    tags: product.tags.map((t) => t.id),
    blurb: product.blurb,
    description: product.description,
    alt: product.alt,
    img: product.img,
    imageId: product.imageId,
    bg: product.bg,
    accent: product.accent,
    box: {
      top: product.boxTop,
      bottom: product.boxBottom,
      left: product.boxLeft,
      right: product.boxRight,
    },
    heightMm: product.heightMm,
    base: product.base,
    material: product.material,
    layerMm: product.layerMm,
    printMins: product.printMins,
    used: product.used,
    finish: product.finish,
    lead: product.lead,
    photos: product.photos,
    video:
      product.videoId || product.videoFile
        ? {
            file: product.videoFile,
            poster: product.videoPoster,
            videoId: product.videoId,
            alt: product.videoAlt ?? "",
          }
        : null,
    hidden: product.hidden,
  };

  return (
    <>
      <AdminTitle
        eyebrow={`Products · No. ${product.no}`}
        title={product.title}
        lede={
          product.heroSlide
            ? `On the shelf, and hero slide ${product.heroSlide.position}. The slide's own photo is changed on the Hero page.`
            : product.hidden
              ? "Hidden from the shop. Turn on “Show in the shop” below to bring it back."
              : "On the shelf, explore and search."
        }
        action={
          <div className="flex flex-wrap gap-3">
            <AdminLink href="/admin/products" className={btn({ variant: "ghost", size: "sm" })}>
              All pieces
            </AdminLink>
            {product.hidden ? null : (
              <AdminLink href={productHref({ id: product.slug })} className={btn({ variant: "ghost", size: "sm" })}>
                See it in the shop
                <Icon name="i-arrow" />
              </AdminLink>
            )}
          </div>
        }
      />
      {/* not keyed by the row: a save keeps the form, and its "Saved" line, mounted */}
      <ProductForm
        mode="edit"
        initial={initial}
        {...lists}
        heroPosition={product.heroSlide?.position ?? null}
      />
      <DeleteProduct
        slug={product.slug}
        title={product.title}
        heroPosition={product.heroSlide?.position ?? null}
      />
    </>
  );
}
