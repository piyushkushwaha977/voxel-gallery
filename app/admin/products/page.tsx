/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { Suspense } from "react";
import { listAdminProducts } from "@/lib/admin-data";
import { squareImage } from "@/lib/images";
import { CATS } from "@/lib/products";
import { formatNumber, formatPrice } from "@/lib/format";
import { AdminTitle } from "@/components/admin/admin-title";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";

const ROW =
  "group grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-surface p-3 text-ink no-underline transition-[border-color,box-shadow] hover:border-ink hover:shadow-e1 sm:grid-cols-[64px_minmax(0,1fr)_auto]";

/** /admin/products — every piece in shelf order, each opening its editor. */
export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <AdminTitle
        eyebrow="Products"
        title="Every piece on the shelf."
        lede="In shelf order. The six marked Hero are on the home page's slicer too: they can be edited but not deleted."
        action={
          <Link href="/admin/products/new" className={btn()}>
            New piece
            <Icon name="i-arrow" />
          </Link>
        }
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the pieces…</p>}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductList({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const [products, params] = await Promise.all([listAdminProducts(), searchParams]);
  const created = typeof params.created === "string" ? params.created : null;
  const deleted = typeof params.deleted === "string" ? params.deleted : null;
  const label = (id: string) => CATS.find((c) => c.id === id)?.label ?? id;

  return (
    <div className="grid gap-4">
      {created || deleted ? (
        <p role="status" className="rounded-md border border-line bg-bg-2 px-4 py-3 text-ui text-ink-2">
          {created ? `Added ${created}. It is on the shelf now.` : `Deleted ${deleted}.`}
        </p>
      ) : null}
      <ul className="m-0 grid list-none gap-3 p-0">
        {products.map((p) => (
          <li key={p.slug}>
            <Link href={`/admin/products/${p.slug}`} className={ROW}>
              <span
                className="row-span-2 block size-16 overflow-hidden rounded-md bg-(--vbg) sm:row-span-1"
                style={{ "--vbg": p.bg } as React.CSSProperties}
              >
                <img
                  src={squareImage(p.img, p.imageId).w560}
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </span>
              <span className="grid min-w-0 gap-1">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="truncate font-display text-title">{p.title}</span>
                  {p.heroSlide ? (
                    <span className="rounded-sm border border-line-2 px-2 py-1 font-mono text-micro text-ink-2 uppercase">
                      Hero {p.heroSlide.position}
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-micro text-ink-3 uppercase">
                  No. {p.no} · {label(p.category)} · {formatNumber(p.baseLikes + p._count.likes)} likes
                </span>
              </span>
              <span className="col-start-2 flex items-center gap-4 sm:col-start-auto">
                <span className="font-display text-numeral tabular-nums">{formatPrice(p.price)}</span>
                <Icon name="i-arrow" className="text-ink-3 transition-transform duration-240 group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
