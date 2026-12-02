import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, EyeOff, PackageX, Plus, Search, TriangleAlert } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllCategories, listAllProducts } from "@/lib/admin-products";
import { isCounted, isInStock, LOW_STOCK, priceRange, productImage, taka, toBn, type Variant } from "@/lib/catalog";
import { fromRow } from "@/lib/product-row";
import { toggleProduct } from "../../product-actions";
import { Switch } from "../switch";

export const metadata: Metadata = { title: "পণ্য" };

/** A weight whose counted stock is running out (but not yet 0). */
const isLow = (v: Variant) => isCounted(v) && v.stock > 0 && v.stock <= LOW_STOCK;

function StockCell({ variants }: { variants: Variant[] }) {
  const counted = variants.filter(isCounted);
  if (counted.length === 0) return <span className="text-xs text-muted">হিসাব নেই</span>;
  return (
    <ul className="space-y-0.5 text-xs">
      {counted.map((v) => (
        <li key={v.label} className={v.stock === 0 ? "font-semibold text-red-700" : isLow(v) ? "font-semibold text-amber-700" : "text-muted"}>
          <span className="font-en">{v.label}</span>: {v.stock === 0 ? "শেষ" : `${toBn(v.stock)}টি`}
        </li>
      ))}
    </ul>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  await requireAdmin();
  const [sp, rows, cats] = await Promise.all([searchParams, listAllProducts(), listAllCategories()]);
  const catName = new Map(cats.map((c) => [c.slug, c.name_bn]));
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const cat = typeof sp.category === "string" && catName.has(sp.category) ? sp.category : "";
  const lowOnly = sp.stock === "low";
  const needsStock = (r: (typeof rows)[number]) => !isInStock(fromRow(r)) || r.variants.some((v) => isLow(v) || (isCounted(v) && v.stock === 0));
  const list = rows.filter(
    (r) =>
      (!cat || r.category === cat) &&
      (!lowOnly || needsStock(r)) &&
      (!q || r.name_bn.toLowerCase().includes(q) || r.name_en.toLowerCase().includes(q) || r.slug.includes(q)),
  );
  const hidden = rows.filter((r) => !r.active).length;
  const out = rows.filter((r) => !isInStock(fromRow(r))).length;
  const low = rows.filter((r) => r.active && r.variants.some(isLow)).length;
  const deleted = typeof sp.deleted === "string" ? sp.deleted : "";

  return (
    <>
      {deleted && (
        <p role="status" className="animate-rise mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
          <CircleCheck className="size-5" /> &quot;{deleted}&quot; মুছে ফেলা হয়েছে।
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">পণ্য</h1>
          <p className="mt-1 text-sm text-muted">
            মোট {toBn(rows.length)}টি · লুকানো {toBn(hidden)} · স্টক শেষ {toBn(out)}
            {low > 0 && (
              <>
                {" · "}
                <Link href="/admin/products?stock=low" className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline">
                  <TriangleAlert className="size-3.5" /> স্টক কম {toBn(low)}টি
                </Link>
              </>
            )}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-gold">
          <Plus className="size-5" /> নতুন পণ্য
        </Link>
      </div>
      {lowOnly && (
        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          শুধু যেসব পণ্যের স্টক কম বা শেষ সেগুলো দেখাচ্ছে।
          <Link href="/admin/products" className="font-semibold underline">সব দেখুন</Link>
        </p>
      )}

      <Form action="/admin/products" className="mt-5 flex flex-wrap gap-2">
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
          {cats.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name_bn}</option>
          ))}
        </select>
        <button className="rounded-xl border border-line bg-white px-4 text-sm font-semibold hover:border-gold">খুঁজুন</button>
      </Form>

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
                <th className="px-4 py-3 font-semibold">স্টক</th>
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
                          {!isInStock(p) && <span className="inline-flex items-center gap-0.5 text-red-700"><PackageX className="size-3" />স্টক শেষ</span>}
                        </div>
                      </div>
                    </td>
                    <td className="hidden text-muted md:table-cell md:px-4 md:py-3">{catName.get(r.category) ?? r.category}</td>
                    <td className="font-en font-semibold md:px-4 md:py-3 md:text-right">{min === max ? taka(min) : `${taka(min)} – ${taka(max)}`}</td>
                    <td className="w-full md:w-auto md:px-4 md:py-3">
                      <StockCell variants={r.variants} />
                    </td>
                    <td className="md:px-4 md:py-3">
                      <div className="flex items-center gap-2 md:justify-center">
                        <span className="text-xs text-muted md:hidden">সাইটে</span>
                        <Switch action={toggleProduct} fields={{ slug: r.slug, field: "active" }} on={r.active} label="সাইটে দেখাবে" />
                      </div>
                    </td>
                    <td className="md:px-4 md:py-3">
                      <div className="flex items-center gap-2 md:justify-center">
                        <span className="text-xs text-muted md:hidden">স্টক</span>
                        <Switch action={toggleProduct} fields={{ slug: r.slug, field: "in_stock" }} on={r.in_stock} label="স্টকে আছে" />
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
