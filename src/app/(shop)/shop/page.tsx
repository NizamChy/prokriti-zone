import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { CategoryChips } from "@/components/category-chips";
import { ProductCard } from "@/components/product-card";
import { toBn } from "@/lib/catalog";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "সব পণ্য" };

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const [{ q }, products] = await Promise.all([searchParams, getProducts()]);
  const raw = typeof q === "string" ? q.trim() : "";
  const query = raw.toLowerCase();
  const list = query
    ? products.filter((p) => p.nameBn.toLowerCase().includes(query) || p.nameEn.toLowerCase().includes(query))
    : products;

  return (
    <>
      <h1 className="section-title">{raw ? `"${raw}" খোঁজার ফলাফল` : "সব পণ্য"}</h1>
      <p className="mt-2 text-muted">{toBn(list.length)}টি পণ্য</p>
      <div className="mt-6">
        <CategoryChips />
      </div>
      {list.length ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-gold-50 text-gold-dark">
            <SearchX size={34} />
          </span>
          <p className="mt-5 text-lg font-semibold">&quot;{raw}&quot; নামে কোনো পণ্য পাওয়া যায়নি</p>
          <p className="mt-1 text-muted">বানান বদলে বা ইংরেজিতে লিখে আবার খুঁজুন, অথবা সব পণ্য দেখুন।</p>
          <Link href="/shop" className="btn btn-gold mt-6">সব পণ্য দেখুন</Link>
        </div>
      )}
    </>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="container-pz py-8">
      <Suspense fallback={<div className="h-96" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
