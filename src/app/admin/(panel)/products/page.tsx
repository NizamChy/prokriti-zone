import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EyeOff, PackageX, Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllProducts } from "@/lib/admin-products";
import { categories, getCategory, priceRange, productImage, taka, toBn } from "@/lib/catalog";
import { fromRow } from "@/lib/product-row";
import { toggleProduct } from "../../product-actions";

export const metadata: Metadata = { title: "পণ্য" };

function Toggle({ slug, field, on, label }: { slug: string; field: "active" | "in_stock"; on: boolean; label: string }) {
  return (
    <form action={toggleProduct}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!on)} />
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        title={label}
        className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-gold-gradient" : "bg-zinc-300"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </button>
    </form>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  await requireAdmin();
  const [sp, rows] = await Promise.all([searchParams, listAllProducts()]);
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const cat = typeof sp.category === "string" && getCategory(sp.category) ? sp.category : "";
  const list = rows.filter(
    (r) =>
      (!cat || r.category === cat) &&
      (!q || r.name_bn.toLowerCase().includes(q) || r.name_en.toLowerCase().includes(q) || r.slug.includes(q)),
  );
  const hidden = rows.filter((r) => !r.active).length;
  const out = rows.filter((r) => !r.in_stock).length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">পণ্য</h1>
          <p className="mt-1 text-sm text-muted">
            মোট {toBn(rows.length)}টি · লুকানো {toBn(hidden)} · স্টক শেষ {toBn(out)}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-gold">
          <Plus className="size-5" /> নতুন পণ্য
        </Link>
      </div>

      <form action="/admin/products" className="mt-5 flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            name="q"
            defaultValue={q}
            placeholder="নাম দিয়ে খুঁজুন"
            className="w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-9 text-sm outline-none focus:border-gold"
          />
        </div>
        <select
          name="category"
          defaultValue={cat}
          className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
          <option value="">সব ক্যাটাগরি</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.nameBn}</option>
          ))}
        </select>
        <button className="rounded-xl border border-line bg-white px-4 text-sm font-semibold hover:border-gold">খুঁজুন</button>
      </form>

      {list.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line bg-white py-14 text-center text-muted">এই খোঁজে কোনো পণ্য নেই।</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="hidden bg-sand/60 text-left text-xs text-muted md:table-header-group">
              <tr>
                <th className="px-4 py-3 font-semibold">পণ্য</th>
                <th className="px-4 py-3 font-semibold">ক্যাটাগরি</th>
                <th className="px-4 py-3 text-right font-semibold">দাম</th>
                <th className="px-4 py-3 text-center font-semibold">সাইটে দেখাবে</th>
                <th className="px-4 py-3 text-center font-semibold">স্টকে আছে</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((r) => {
                const p = fromRow(r);
                const { min, max } = priceRange(p);
                return (
                  <tr key={r.slug} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:table-row md:p-0 ${r.active ? "" : "bg-zinc-50"}`}>
                    <td className="flex min-w-0 flex-1 items-center gap-3 md:px-4 md:py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={productImage(p)} alt="" loading="lazy" className={`size-12 shrink-0 rounded-lg border border-line object-cover ${r.active ? "" : "opacity-50"}`} />
                      <div className="min-w-0">
                        <Link href={`/admin/products/${r.slug}`} className="font-semibold hover:text-gold-dark">
                          {r.name_bn}
                        </Link>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                          <span className="font-en">{r.name_en || r.slug}</span>
                          {!r.active && <span className="inline-flex items-center gap-0.5 text-zinc-600"><EyeOff className="size-3" />লুকানো</span>}
                          {!r.in_stock && <span className="inline-flex items-center gap-0.5 text-red-700"><PackageX className="size-3" />স্টক শেষ</span>}
                        </div>
                      </div>
                    </td>
                    <td className="hidden text-muted md:table-cell md:px-4 md:py-3">{getCategory(r.category)?.nameBn ?? r.category}</td>
                    <td className="font-en font-semibold md:px-4 md:py-3 md:text-right">{min === max ? taka(min) : `${taka(min)} – ${taka(max)}`}</td>
                    <td className="md:px-4 md:py-3">
                      <div className="flex items-center gap-2 md:justify-center">
                        <span className="text-xs text-muted md:hidden">সাইটে</span>
                        <Toggle slug={r.slug} field="active" on={r.active} label="সাইটে দেখাবে" />
                      </div>
                    </td>
                    <td className="md:px-4 md:py-3">
                      <div className="flex items-center gap-2 md:justify-center">
                        <span className="text-xs text-muted md:hidden">স্টক</span>
                        <Toggle slug={r.slug} field="in_stock" on={r.in_stock} label="স্টকে আছে" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}
