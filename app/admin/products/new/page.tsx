import { Suspense } from "react";
import { listCategoriesAndTags } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { NEW_PRODUCT, ProductForm } from "@/components/admin/product-form";
import { AdminLink } from "@/components/admin/unsaved-guard";
import { btn } from "@/lib/button";

/**
 * /admin/products/new — a new piece. It goes on the shelf, explore and search the
 * moment it is saved, and never onto the hero, whose six slides are fixed.
 */
export default function NewProductPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Products"
        title="A new piece."
        lede="It joins the shelf, explore and search as soon as you save. The hero keeps its six pieces."
        action={
          <AdminLink href="/admin/products" className={btn({ variant: "ghost", size: "sm" })}>
            All pieces
          </AdminLink>
        }
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the form…</p>}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  return <ProductForm mode="create" initial={NEW_PRODUCT} {...await listCategoriesAndTags()} />;
}
