"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Minus, Phone, Plus, ShoppingBag } from "lucide-react";
import {
  discountPercent,
  effectivePrice,
  firstAvailable,
  isCounted,
  isInStock,
  LOW_STOCK,
  maxQty,
  taka,
  toBn,
  variantAvailable,
  type Product,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { useCart } from "./cart-provider";
import { flyToCart } from "./fly-to-cart";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [label, setLabel] = useState(firstAvailable(product).label);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.label === label) ?? product.variants[0];
  const off = discountPercent(variant);
  const max = maxQty(variant);

  const actions = !isInStock(product) ? (
    <p className="flex-1 rounded-lg bg-sand px-4 py-3 text-center font-semibold text-muted">
      এই পণ্যটি এখন স্টকে নেই। আগাম অর্ডার দিতে কল করুন।
    </p>
  ) : (
    <>
      <button
        onClick={async () => {
          await flyToCart(document.querySelector("[data-product-image]"));
          add(product.slug, variant.label, qty);
        }}
        className="btn btn-outline flex-1"
      >
        <ShoppingBag size={18} /> কার্টে যোগ করুন
      </button>
      <button
        onClick={() => {
          add(product.slug, variant.label, qty);
          router.push("/checkout");
        }}
        className="btn btn-gold flex-1"
      >
        এখনই অর্ডার করুন
      </button>
    </>
  );

  return (
    <div className="mt-7 border-y border-line py-6">
      <div className="flex flex-wrap items-baseline gap-3">
        <span key={variant.label + qty} className="animate-fade font-en text-4xl font-bold">
          {taka(effectivePrice(variant) * qty)}
        </span>
        {variant.salePrice && (
          <>
            <span className="font-en text-xl text-muted line-through">{taka(variant.price * qty)}</span>
            <span className="rounded-md bg-gold-gradient px-2 py-0.5 text-sm font-bold text-white">{toBn(off)}% ছাড়</span>
          </>
        )}
      </div>

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold">ওজন</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.variants.map((v) => {
            const active = v.label === label;
            return (
              <button
                key={v.label}
                disabled={!variantAvailable(v)}
                onClick={() => {
                  setLabel(v.label);
                  setQty((q) => Math.max(1, Math.min(q, maxQty(v))));
                }}
                aria-pressed={active}
                className={`rounded-lg border px-4 py-2 text-left transition ${
                  active ? "border-gold bg-gold-50 ring-1 ring-gold" : "border-line hover:border-gold-light"
                } ${variantAvailable(v) ? "" : "cursor-not-allowed opacity-50 hover:border-line"}`}
              >
                <span className="block font-en font-bold">{v.label}</span>
                <span className="block text-sm text-muted">{variantAvailable(v) ? taka(effectivePrice(v)) : "স্টক শেষ"}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center gap-4">
        <span className="text-[15px] font-semibold">পরিমাণ</span>
        <div className="flex items-center rounded-lg border border-line">
          <button className="grid h-11 w-11 place-items-center hover:bg-sand" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="কমান">
            <Minus size={16} />
          </button>
          <span className="w-10 text-center font-en font-bold">{toBn(qty)}</span>
          <button className="grid h-11 w-11 place-items-center hover:bg-sand disabled:opacity-30" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="বাড়ান">
            <Plus size={16} />
          </button>
        </div>
        {isInStock(product) && isCounted(variant) && variant.stock > 0 && variant.stock <= LOW_STOCK && (
          <span className="text-sm font-semibold text-red-700">মাত্র {toBn(variant.stock)}টি বাকি</span>
        )}
      </div>

      <div className="mt-6 hidden gap-3 sm:flex">{actions}</div>

      <a href={`tel:${site.hotline}`} className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-forest hover:underline">
        <Phone size={16} /> ফোনে অর্ডার করুন: <span className="font-en">{site.hotline}</span>
      </a>

      {/* Mobile: actions stay reachable at the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white/95 p-3 backdrop-blur sm:hidden">
        {actions}
      </div>
    </div>
  );
}
