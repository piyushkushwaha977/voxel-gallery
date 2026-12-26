import Link from "next/link";
import { AdminTitle } from "@/components/admin/admin-title";
import { NEW_PRODUCT, ProductForm } from "@/components/admin/product-form";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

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
          <Link href="/admin/products" className={cn(btn({ variant: "ghost", size: "sm" }))}>
            All pieces
          </Link>
        }
      />
      <ProductForm mode="create" initial={NEW_PRODUCT} />
    </>
  );
}
