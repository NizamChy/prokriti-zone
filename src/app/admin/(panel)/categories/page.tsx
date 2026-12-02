import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, EyeOff, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllCategories, listAllProducts } from "@/lib/admin-products";
import { categoryImage, toBn } from "@/lib/catalog";
import { fromCategoryRow } from "@/lib/product-row";
import { toggleCategory } from "../../content-actions";
import { Switch } from "../switch";

export const metadata: Metadata = { title: "ক্যাটাগরি" };

async function Categories({ searchParams }: { searchParams: PageProps<"/admin/categories">["searchParams"] }) {
  await requireAdmin();
  const [sp, cats, products] = await Promise.all([searchParams, listAllCategories(), listAllProducts()]);
  const count = new Map<string, number>();
  for (const p of products) count.set(p.category, (count.get(p.category) ?? 0) + 1);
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
          <h1 className="text-2xl font-bold">ক্যাটাগরি</h1>
          <p className="mt-1 text-sm text-muted">মোট {toBn(cats.length)}টি · সাইটের মেনুতে এই ক্রমে দেখাবে</p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-gold">
          <Plus className="size-5" /> নতুন ক্যাটাগরি
        </Link>
      </div>

      {cats.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line bg-white py-14 text-center text-muted">এখনও কোনো ক্যাটাগরি নেই।</p>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {cats.map((c) => (
            <li key={c.slug} className={`flex items-center gap-3 px-4 py-3 ${c.active ? "" : "bg-zinc-50"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={categoryImage(fromCategoryRow(c))}
                alt=""
                loading="lazy"
                className={`size-12 shrink-0 rounded-full border border-line object-cover ${c.active ? "" : "opacity-50"}`}
              />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/categories/${c.slug}`} className="font-semibold hover:text-gold-dark">
                  {c.name_bn}
                </Link>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                  <span className="font-en">{c.name_en || c.slug}</span>
                  <span>· {toBn(count.get(c.slug) ?? 0)}টি পণ্য</span>
                  {!c.active && (
                    <span className="inline-flex items-center gap-0.5 text-zinc-600">
                      <EyeOff className="size-3" />
                      লুকানো
                    </span>
                  )}
                </div>
              </div>
              <Switch action={toggleCategory} fields={{ slug: c.slug }} on={c.active} label="সাইটে দেখাবে" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function AdminCategories({ searchParams }: PageProps<"/admin/categories">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
      <Categories searchParams={searchParams} />
    </Suspense>
  );
}
