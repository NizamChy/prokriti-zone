"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";
import { flyToCart } from "./fly-to-cart";

export function QuickAdd({ slug, label, disabled = false }: { slug: string; label: string; disabled?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      disabled={disabled}
      onClick={async (e) => {
        const card = e.currentTarget.closest("article");
        setAdded(true);
        await flyToCart(card?.querySelector("img"));
        add(slug, label);
        setTimeout(() => setAdded(false), 1200);
      }}
      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gold text-[15px] font-semibold text-gold-dark transition hover:bg-gold-gradient hover:text-white active:scale-[0.97] disabled:pointer-events-none disabled:border-line disabled:text-muted"
    >
      {disabled ? (
        <>
          <ShoppingBag size={17} /> স্টক শেষ
        </>
      ) : added ? (
        <>
          <Check size={17} /> যোগ হয়েছে
        </>
      ) : (
        <>
          <ShoppingBag size={17} /> কার্টে যোগ করুন
        </>
      )}
    </button>
  );
}
