import Link from "next/link";
import { Suspense } from "react";
import { getAdminOverview } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { Icon } from "@/components/icons";
import { formatNumber } from "@/lib/format";

const TILE =
  "group grid min-h-32 content-between gap-4 rounded-lg border border-line bg-surface p-card text-ink no-underline transition-[border-color,box-shadow,transform] duration-240 hover:border-ink hover:shadow-e1 active:translate-y-px";

const STATIC_TILE = "grid min-h-32 content-between gap-4 rounded-lg border border-line bg-bg-2 p-card";

/** /admin — the shop at a glance, and the way into each section. */
export default function AdminOverviewPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Admin"
        title="The shop at a glance."
        lede="Add and edit pieces, organise them, change the hero's photos, and choose who else can open this panel."
      />
      <Suspense fallback={<Tiles />}>
        <Overview />
      </Suspense>
    </>
  );
}

function Tiles({ counts }: { counts?: Awaited<ReturnType<typeof getAdminOverview>> }) {
  const n = (v: number | undefined) => (v === undefined ? "…" : formatNumber(v));
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
      <li>
        <Link href="/admin/products" className={TILE}>
          <span className="font-mono text-micro text-ink-3 uppercase">Products</span>
          <span className="flex items-end justify-between gap-3">
            <span className="font-display text-h2 tabular-nums">{n(counts?.products)}</span>
            <Icon name="i-arrow" className="transition-transform duration-240 group-hover:translate-x-1" />
          </span>
        </Link>
      </li>
      <li>
        <Link href="/admin/categories" className={TILE}>
          <span className="font-mono text-micro text-ink-3 uppercase">
            Categories · {n(counts?.tags)} {counts?.tags === 1 ? "tag" : "tags"}
          </span>
          <span className="flex items-end justify-between gap-3">
            <span className="font-display text-h2 tabular-nums">{n(counts?.categories)}</span>
            <Icon name="i-arrow" className="transition-transform duration-240 group-hover:translate-x-1" />
          </span>
        </Link>
      </li>
      <li>
        <Link href="/admin/hero" className={TILE}>
          <span className="font-mono text-micro text-ink-3 uppercase">Hero slides</span>
          <span className="flex items-end justify-between gap-3">
            <span className="font-display text-h2 tabular-nums">{n(counts?.slides)}</span>
            <Icon name="i-arrow" className="transition-transform duration-240 group-hover:translate-x-1" />
          </span>
        </Link>
      </li>
      <li>
        <Link href="/admin/users" className={TILE}>
          <span className="font-mono text-micro text-ink-3 uppercase">
            Users · {n(counts?.admins)} {counts?.admins === 1 ? "admin" : "admins"}
          </span>
          <span className="flex items-end justify-between gap-3">
            <span className="font-display text-h2 tabular-nums">{n(counts?.users)}</span>
            <Icon name="i-arrow" className="transition-transform duration-240 group-hover:translate-x-1" />
          </span>
        </Link>
      </li>
      <li className={STATIC_TILE}>
        <span className="font-mono text-micro text-ink-3 uppercase">Likes, from signed-in visitors</span>
        <span className="font-display text-h2 tabular-nums">{n(counts?.likes)}</span>
      </li>
    </ul>
  );
}

async function Overview() {
  return <Tiles counts={await getAdminOverview()} />;
}
