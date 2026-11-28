import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { categories, products, toBn } from "@/lib/catalog";

export const metadata: Metadata = { title: "সব পণ্য" };

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const { q } = await searchParams;
  const raw = typeof q === "string" ? q.trim() : "";
  const query = raw.toLowerCase();
  const list = query
    ? products.filter((p) => p.nameBn.toLowerCase().includes(query) || p.nameEn.toLowerCase().includes(query))
    : products;

  return (
    <>
      <h1 className="section-title">{raw ? `"${raw}" এর ফলাফল` : "সব পণ্য"}</h1>
      <p className="mt-1 text-muted">{toBn(list.length)}টি পণ্য পাওয়া গেছে</p>
      <CategoryChips />
      {list.length ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      ) : (
        <p className="mt-16 text-center text-muted">কোনো পণ্য পাওয়া যায়নি। অন্য নাম দিয়ে খুঁজে দেখুন।</p>
      )}
    </>
  );
}

function CategoryChips() {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      <Link href="/shop" className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-white">সব</Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/category/${c.slug}`}
          className="rounded-full border border-gold-light bg-white px-4 py-1.5 text-sm hover:border-gold"
        >
          {c.icon} {c.nameBn}
        </Link>
      ))}
    </div>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="container-pz py-10">
      <Suspense fallback={<p className="text-muted">লোড হচ্ছে…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
