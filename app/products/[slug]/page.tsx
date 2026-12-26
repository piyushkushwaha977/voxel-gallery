import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATS, tagLabel } from "@/lib/products";
import { exploreHref, getGallery, productHref } from "@/lib/catalog";
import {
  getNeighbours,
  getProductBySlug,
  getProductSlugs,
  getRelatedProducts,
} from "@/lib/catalog-data";
import { formatPrice } from "@/lib/format";
import { PageShell } from "@/components/layout/page-shell";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductContact } from "@/components/product/product-contact";
import { ProductSpecs } from "@/components/product/product-specs";
import { ProductCard } from "@/components/shelf/product-card";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";
import { ENTER, enterStep } from "@/lib/motion";
import { Reveal, RevealItem, RevealList } from "@/components/motion/reveal";

/**
 * /products/[slug] — one page per piece.
 *
 * The folder name [slug] makes this a dynamic route: /products/dragon-lamp renders
 * this file with params.slug === "dragon-lamp".
 *
 * generateStaticParams lists every slug at build time, so each product page is
 * prerendered to static HTML instead of being rendered on each visit.
 */
/**
 * Lets the page wait for its piece instead of needing a placeholder shell. An admin
 * save expires the cached catalogue, and the next view then renders this page again;
 * without this line that render fails and every product page answers 500 (production
 * only: neither the build nor the dev server shows it).
 */
export const instant = false;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Piece not found · Voxel" };
  return {
    title: `${product.title} · Voxel`,
    description: product.blurb,
    alternates: { canonical: productHref(product) },
    // Naming openGraph replaces the root layout's, so its shared fields are said again.
    openGraph: {
      siteName: "Voxel",
      type: "website",
      locale: "en_IN",
      images: [{ url: product.preview, width: 1200, height: 630, alt: product.alt }],
    },
  };
}

const TAG_LINK =
  "inline-flex min-h-11 items-center rounded-sm border border-line-2 px-3 font-mono text-micro text-ink-2 uppercase no-underline transition-[border-color,color] hover:border-ink hover:text-ink";

const CRUMB = "inline-flex min-h-11 items-center no-underline transition-colors hover:text-ink";

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  // An unknown slug renders app/products/[slug]/not-found.tsx with a 404 status.
  if (!product) notFound();

  const [related, { prev, next, position, total }] = await Promise.all([
    getRelatedProducts(product),
    getNeighbours(product),
  ]);
  const category = CATS.find((c) => c.id === product.cat)!;

  return (
    <PageShell>
      <article
        className="wrap pt-6 pb-section"
        aria-labelledby="product-title"
        style={{ "--piece": product.accent } as React.CSSProperties}
      >
        <nav aria-label="Breadcrumb" className={`mb-4 ${ENTER}`} style={enterStep(0)}>
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0 font-mono text-micro text-ink-3 uppercase">
            <li>
              <Link href="/explore" className={CRUMB}>
                Explore
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={exploreHref({ cat: product.cat })} className={CRUMB}>
                {category.label}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-2">
              No. {product.no}
            </li>
          </ol>
        </nav>

        <div className="grid items-start gap-column lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className={`lg:sticky lg:top-24 ${ENTER}`} style={enterStep(1)}>
            <ProductGallery product={product} gallery={getGallery(product)} />
          </div>

          <div className="grid content-start gap-5">
            <p className={`font-mono text-micro text-ink-3 uppercase ${ENTER}`} style={enterStep(2)}>
              {product.kind}
            </p>
            <h1
              className={`font-display text-h3 text-balance ${ENTER}`}
              style={enterStep(3)}
              id="product-title"
            >
              {product.title}
            </h1>
            <div className={`flex flex-wrap items-baseline gap-3 ${ENTER}`} style={enterStep(4)}>
              <span className="font-display text-numeral tabular-nums">
                {formatPrice(product.price)}
              </span>
              <span className="font-mono text-micro text-ink-3 uppercase">Includes finish</span>
            </div>
            <p className={`max-w-measure-long text-ink-2 ${ENTER}`} style={enterStep(5)}>
              {product.desc}
            </p>

            <div className={`grid gap-5 ${ENTER}`} style={enterStep(6)}>
              <ProductContact product={product} idPrefix="page" />
            </div>

            <Reveal>
              <ProductSpecs product={product} />
            </Reveal>

            <Reveal className="grid gap-2">
              <p className="font-mono text-micro text-ink-3 uppercase">More in</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                <li>
                  <Link href={exploreHref({ cat: product.cat })} className={TAG_LINK}>
                    {category.label}
                  </Link>
                </li>
                {product.tags.map((t) => (
                  <li key={t}>
                    <Link href={exploreHref({ tags: [t] })} className={TAG_LINK}>
                      {tagLabel(t)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>

            <nav
              aria-label="Other pieces"
              className="flex items-center justify-between gap-3 border-t border-line pt-4"
            >
              <Link
                href={productHref(prev)}
                className={cn(btn({ variant: "ghost", size: "sm" }), "group")}
              >
                {/* the flip sits on a wrapper so the icon's own transform can nudge it */}
                <span className="inline-flex -scale-x-100">
                  <Icon
                    name="i-arrow"
                    className="transition-transform duration-240 group-hover:translate-x-1"
                  />
                </span>
                Previous
              </Link>
              <span className="font-mono text-micro tracking-mini text-ink-3 tabular-nums">
                {position} / {total}
              </span>
              <Link
                href={productHref(next)}
                className={cn(btn({ variant: "ghost", size: "sm" }), "group")}
              >
                Next
                <Icon
                  name="i-arrow"
                  className="transition-transform duration-240 group-hover:translate-x-1"
                />
              </Link>
            </nav>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="wrap pb-section" aria-labelledby="related-title">
          <Reveal className="mb-block flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-h2 text-balance" id="related-title">
              More like this
            </h2>
            <Link href="/explore" className={btn({ variant: "ghost", size: "sm" })}>
              See every piece
              <Icon name="i-arrow" />
            </Link>
          </Reveal>
          <RevealList className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6">
            {related.map((p) => (
              /* the item carries the reveal so the card keeps its own hover transform */
              <RevealItem key={p.id} className="flex min-w-0 *:flex-auto">
                <ProductCard product={p} />
              </RevealItem>
            ))}
          </RevealList>
        </section>
      )}
    </PageShell>
  );
}
