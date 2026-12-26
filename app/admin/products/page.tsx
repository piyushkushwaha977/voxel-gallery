import Link from "next/link";
import { Suspense } from "react";
import { listAdminProducts, listCategoriesAndTags } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { ProductList } from "@/components/admin/product-list";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";

/** /admin/products — every piece in shelf order, hidden ones too, each opening its editor. */
export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <AdminTitle
        eyebrow="Products"
        title="Every piece on the shelf."
        lede="The six marked Hero are on the home page's slicer too: they can be edited, but not hidden or deleted."
        action={
          <Link href="/admin/products/new" className={btn()}>
            New piece
            <Icon name="i-plus" />
          </Link>
        }
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the pieces…</p>}>
        <Products searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const [rows, { categories }, params] = await Promise.all([
    listAdminProducts(),
    listCategoriesAndTags(),
    searchParams,
  ]);
  const created = rows.find((p) => p.slug === params.created);
  const deleted = typeof params.deleted === "string" ? params.deleted : null;

  return (
    <div className="grid gap-5">
      {created || deleted ? (
        <p role="status" className="rounded-md border border-line bg-bg-2 px-4 py-3 text-ui text-ink-2">
          {created
            ? `Added ${created.title}. ${created.hidden ? "It is hidden from the shop for now." : "It is on the shelf now."}`
            : `Deleted ${deleted}.`}
        </p>
      ) : null}
      <ProductList
        categories={categories}
        products={rows.map(({ heroSlide, baseLikes, _count, ...p }) => ({
          ...p,
          heroPosition: heroSlide?.position ?? null,
          likes: baseLikes + _count.likes,
        }))}
      />
    </div>
  );
}
