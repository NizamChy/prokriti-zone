"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { discountPercent, effectivePrice, taka, toBn, type Product } from "@/lib/catalog";
import { site } from "@/lib/site";
import { useCart } from "./cart-provider";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [label, setLabel] = useState(product.variants[0].label);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = product.variants.find((v) => v.label === label) ?? product.variants[0];
  const off = discountPercent(variant);

  return (
    <div className="mt-6 rounded-3xl border border-gold-light bg-white p-6">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-bold text-gold-dark">{taka(effectivePrice(variant) * qty)}</span>
        {variant.salePrice && (
          <>
            <span className="text-lg text-muted line-through">{taka(variant.price * qty)}</span>
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-sm font-bold text-white">-{toBn(off)}% ছাড়</span>
          </>
        )}
      </div>

      <p className="mt-5 text-sm font-semibold text-leaf-dark">ওজন নির্বাচন করুন</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {product.variants.map((v) => (
          <button
            key={v.label}
            onClick={() => setLabel(v.label)}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
              v.label === label ? "border-gold bg-gold-50 text-gold-dark" : "border-gold-light hover:border-gold"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="flex items-center rounded-full border-2 border-gold-light">
          <button className="px-4 py-2 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="কমান">−</button>
          <span className="w-8 text-center font-semibold">{toBn(qty)}</span>
          <button className="px-4 py-2 text-lg" onClick={() => setQty((q) => q + 1)} aria-label="বাড়ান">+</button>
        </div>
        <button
          onClick={() => {
            add(product.slug, variant.label, qty);
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }}
          className="btn-outline flex-1"
        >
          {added ? "✓ যোগ হয়েছে" : "কার্টে যোগ করুন"}
        </button>
      </div>
      <button
        onClick={() => {
          add(product.slug, variant.label, qty);
          router.push("/checkout");
        }}
        className="btn-gold mt-3 w-full text-lg"
      >
        এখনই অর্ডার করুন
      </button>
      <a href={`tel:${site.hotline}`} className="mt-3 block text-center text-sm text-leaf hover:underline">
        📞 ফোনে অর্ডার করুন: {site.hotline}
      </a>
    </div>
  );
}
