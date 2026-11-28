"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { taka, toBn } from "@/lib/catalog";

export default function CartPage() {
  const { lines, subtotal, setQty, remove, ready } = useCart();

  if (!ready) return <div className="container-pz py-20 text-center text-muted">লোড হচ্ছে…</div>;

  if (!lines.length) {
    return (
      <div className="container-pz py-20 text-center">
        <p className="text-6xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold text-leaf-dark">আপনার কার্ট খালি</h1>
        <Link href="/shop" className="btn-gold mt-6">কেনাকাটা শুরু করুন</Link>
      </div>
    );
  }

  return (
    <div className="container-pz py-10">
      <h1 className="section-title">আপনার কার্ট</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <ul className="divide-y divide-gold-light rounded-3xl bg-white p-2 shadow-sm">
          {lines.map((l) => (
            <li key={l.slug + l.label} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex-1 min-w-40">
                <Link href={`/product/${l.slug}`} className="font-semibold hover:text-leaf">{l.nameBn}</Link>
                <p className="text-sm text-muted">{l.label} · {taka(l.unitPrice)}</p>
              </div>
              <div className="flex items-center rounded-full border border-gold-light">
                <button className="px-3 py-1" onClick={() => setQty(l.slug, l.label, l.qty - 1)} aria-label="কমান">−</button>
                <span className="w-7 text-center">{toBn(l.qty)}</span>
                <button className="px-3 py-1" onClick={() => setQty(l.slug, l.label, l.qty + 1)} aria-label="বাড়ান">+</button>
              </div>
              <p className="w-24 text-right font-semibold text-gold-dark">{taka(l.lineTotal)}</p>
              <button onClick={() => remove(l.slug, l.label)} className="text-sm text-red-600 hover:underline">মুছুন</button>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex justify-between text-lg">
            <span>সাবটোটাল</span>
            <span className="font-bold text-gold-dark">{taka(subtotal)}</span>
          </div>
          <p className="mt-2 text-sm text-muted">ডেলিভারি চার্জ চেকআউটে যোগ হবে।</p>
          <Link href="/checkout" className="btn-gold mt-6 w-full">চেকআউট করুন</Link>
          <Link href="/shop" className="mt-3 block text-center text-sm text-leaf hover:underline">আরও কেনাকাটা করুন</Link>
        </aside>
      </div>
    </div>
  );
}
