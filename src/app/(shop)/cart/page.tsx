"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { taka, toBn } from "@/lib/catalog";

export default function CartPage() {
  const { lines, subtotal, setQty, remove, ready } = useCart();

  if (!ready) return <div className="h-96" />;

  if (!lines.length) {
    return (
      <div className="container-pz flex flex-col items-center py-20 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-gold-50 text-gold-dark">
          <ShoppingBag size={40} />
        </span>
        <h1 className="mt-5 text-2xl font-bold">আপনার কার্ট খালি</h1>
        <p className="mt-2 text-muted">পছন্দের পণ্য কার্টে যোগ করে এখানে দেখুন।</p>
        <Link href="/shop" className="btn btn-gold mt-6">কেনাকাটা শুরু করুন</Link>
      </div>
    );
  }

  return (
    <div className="container-pz py-10">
      <h1 className="section-title">আপনার কার্ট</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <ul className="divide-y divide-line rounded-lg border border-line">
          {lines.map((l) => (
            <li key={l.slug + l.label} className="flex items-center gap-4 p-4">
              <Link href={`/product/${l.slug}`} className="shrink-0">
                <Image src={l.image} alt={l.nameBn} width={88} height={88} className="h-[88px] w-[88px] rounded-md object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${l.slug}`} className="font-semibold hover:text-forest">{l.nameBn}</Link>
                <p className="text-sm text-muted">{l.label}, প্রতিটি {taka(l.unitPrice)}</p>
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex items-center rounded-lg border border-line">
                    <button className="grid h-9 w-9 place-items-center" onClick={() => setQty(l.slug, l.label, l.qty - 1)} aria-label="কমান"><Minus size={15} /></button>
                    <span className="w-7 text-center font-semibold">{toBn(l.qty)}</span>
                    <button className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={l.qty >= l.max} onClick={() => setQty(l.slug, l.label, l.qty + 1)} aria-label="বাড়ান"><Plus size={15} /></button>
                  </div>
                  <button onClick={() => remove(l.slug, l.label)} className="flex items-center gap-1 text-sm text-muted hover:text-red-600">
                    <Trash2 size={15} /> মুছুন
                  </button>
                </div>
              </div>
              <p className="font-en text-lg font-bold">{taka(l.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-lg bg-sand p-6 lg:sticky lg:top-28">
          <div className="flex justify-between text-lg">
            <span>সাবটোটাল</span>
            <span className="font-en font-bold">{taka(subtotal)}</span>
          </div>
          <p className="mt-2 text-sm text-muted">ডেলিভারি চার্জ চেকআউটে যোগ হবে।</p>
          <Link href="/checkout" className="btn btn-gold mt-6 w-full">অর্ডার করুন</Link>
          <Link href="/shop" className="mt-4 block text-center text-sm font-medium text-forest hover:underline">আরও কেনাকাটা করুন</Link>
        </aside>
      </div>
    </div>
  );
}
