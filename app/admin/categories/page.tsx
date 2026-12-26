import { Suspense } from "react";
import { getAdminLists } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { ShortcutList, TermList } from "@/components/admin/category-lists";

/**
 * /admin/categories — how the shop is organised: its categories, its tags, and the
 * shortcuts that search and Explore offer. The order here is the order customers see.
 */
export default function AdminCategoriesPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Categories and tags"
        title="How the shop is organised."
        lede="Customers filter and search by these, in this order. One with no visible piece stays out of the shop until it has one."
      />
      <Suspense fallback={<p className="text-ui text-ink-3">Loading the lists…</p>}>
        <Lists />
      </Suspense>
    </>
  );
}

async function Lists() {
  const { categories, tags, shortcuts } = await getAdminLists();
  return (
    <div className="grid gap-6">
      <TermList list="category" terms={categories} shortcuts={shortcuts} />
      <TermList list="tag" terms={tags} shortcuts={shortcuts} />
      <ShortcutList shortcuts={shortcuts} categories={categories} tags={tags} />
    </div>
  );
}
