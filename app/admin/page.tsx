import Link from "next/link";
import { Suspense } from "react";
import { getAdminOverview, getAdminUploads } from "@/lib/admin-data";
import { AdminTitle } from "@/components/admin/admin-title";
import { Icon } from "@/components/icons";
import { formatNumber } from "@/lib/format";

const TILE =
  "group grid h-full min-h-32 content-between gap-4 rounded-lg border border-line bg-surface p-card text-ink no-underline transition-[border-color,box-shadow,transform] duration-240 hover:border-ink hover:shadow-e1 active:translate-y-px";

const STATIC_TILE = "grid min-h-32 content-between gap-4 rounded-lg border border-line bg-bg-2 p-card";

const LABEL = "font-mono text-micro text-ink-3 uppercase";
const NUMBER = "font-display text-h2 tabular-nums";

/** /admin — the shop at a glance, and the way into each section. */
export default function AdminOverviewPage() {
  return (
    <>
      <AdminTitle
        eyebrow="Admin"
        title="The shop at a glance."
        lede="Add and edit pieces, organise them, change the hero's photos, and choose who else can open this panel."
      />
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
        <Suspense fallback={<Tiles />}>
          <Overview />
        </Suspense>
        {/* on its own: it waits for Cloudinary, the others only for the database */}
        <li>
          <Suspense fallback={<StorageTile value="…" />}>
            <Storage />
          </Suspense>
        </li>
      </ul>
    </>
  );
}

function LinkTile({ href, label, value }: { href: string; label: string; value: string }) {
  return (
    <Link href={href} className={TILE}>
      <span className={LABEL}>{label}</span>
      <span className="flex items-end justify-between gap-3">
        <span className={NUMBER}>{value}</span>
        <Icon name="i-arrow" className="transition-transform duration-240 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function Tiles({ counts }: { counts?: Awaited<ReturnType<typeof getAdminOverview>> }) {
  const n = (v: number | undefined) => (v === undefined ? "…" : formatNumber(v));
  return (
    <>
      <li>
        <LinkTile href="/admin/products" label="Products" value={n(counts?.products)} />
      </li>
      <li>
        <LinkTile
          href="/admin/categories"
          label={`Categories · ${n(counts?.tags)} ${counts?.tags === 1 ? "tag" : "tags"}`}
          value={n(counts?.categories)}
        />
      </li>
      <li>
        <LinkTile href="/admin/hero" label="Hero slides" value={n(counts?.slides)} />
      </li>
      <li>
        <LinkTile
          href="/admin/users"
          label={`Users · ${n(counts?.admins)} ${counts?.admins === 1 ? "admin" : "admins"}`}
          value={n(counts?.users)}
        />
      </li>
      <li className={STATIC_TILE}>
        <span className={LABEL}>Likes, from signed-in visitors</span>
        <span className={NUMBER}>{n(counts?.likes)}</span>
      </li>
    </>
  );
}

async function Overview() {
  return <Tiles counts={await getAdminOverview()} />;
}

function StorageTile({ value }: { value: string }) {
  return <LinkTile href="/admin/storage" label="Storage · files not used" value={value} />;
}

async function Storage() {
  const uploads = await getAdminUploads();
  // "?" when Cloudinary does not answer; the page itself says so in words
  return <StorageTile value={uploads ? formatNumber(uploads.removable.length + uploads.recent.length) : "?"} />;
}
