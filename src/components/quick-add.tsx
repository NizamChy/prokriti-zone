"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart-provider";

export function QuickAdd({ slug, label, disabled = false }: { slug: string; label: string; disabled?: boolean }) {
  const { add, setDrawerOpen } = useCart();
  return (
    <button
      disabled={disabled}
      onClick={() => {
        add(slug, label);
        setDrawerOpen(true);
      }}
      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gold text-[15px] font-semibold text-gold-dark transition hover:bg-gold hover:text-white active:scale-[0.97] disabled:pointer-events-none disabled:border-line disabled:text-muted"
    >
      <ShoppingBag size={17} /> {disabled ? "স্টক শেষ" : "কার্টে যোগ করুন"}
    </button>
  );
}
