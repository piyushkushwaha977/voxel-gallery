import Link from "next/link";
import { AdminTitle } from "@/components/admin/admin-title";
import { btn } from "@/lib/button";

/** A piece that is not in the database, e.g. an old link to one that was deleted. */
export default function AdminNotFound() {
  return (
    <AdminTitle
      eyebrow="404"
      title="There is nothing here."
      lede="This piece may have been deleted. The products page lists every one that exists."
      action={
        <Link href="/admin/products" className={btn()}>
          All pieces
        </Link>
      }
    />
  );
}
