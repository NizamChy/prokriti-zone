"use client";

import { ShoppingCart } from "lucide-react";
import { taka, toBn } from "@/lib/catalog";
import { useCart } from "./cart-provider";

/**
 * Desktop cart tab pinned to the right edge: icon + count on top, running
 * total underneath. It is the landing spot for the fly-to-cart photo, and its
 * icon hops each time something is added (keyed on bumpKey to replay).
 */
export function FloatingCart() {
  const { count, subtotal, bumpKey, ready, setDrawerOpen } = useCart();
  const items = ready ? count : 0;
  return (
    <button
      type="button"
      data-cart-target="float"
      onClick={() => setDrawerOpen(true)}
      aria-label={`কার্ট খুলুন, ${toBn(items)}টি পণ্য, মোট ${taka(ready ? subtotal : 0)}`}
      className="group fixed right-0 top-1/2 z-30 hidden w-[104px] -translate-y-1/2 overflow-hidden rounded-l-2xl border border-r-0 border-line bg-white text-left shadow-[0_1px_2px_rgba(28,27,24,.06),0_18px_40px_-12px_rgba(28,27,24,.28)] transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(28,27,24,.06),0_24px_48px_-12px_rgba(28,27,24,.34)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold/50 lg:block"
    >
      <span className="flex flex-col items-center px-2 pb-2.5 pt-3.5">
        <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gold-50 text-gold-dark ring-1 ring-gold/15 transition-colors group-hover:bg-gold-gradient group-hover:text-white">
          <span key={`i${bumpKey}`} data-cart-icon className={`grid place-items-center ${bumpKey ? "animate-cart-pop" : ""}`}>
            <ShoppingCart size={21} strokeWidth={2} />
          </span>
          {items > 0 && (
            <span
              key={`b${bumpKey}`}
              className="animate-bump absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1.5 font-en text-[11px] font-bold leading-none text-white ring-2 ring-white"
            >
              {toBn(items)}
            </span>
          )}
        </span>
        <span className="mt-1.5 text-[12.5px] font-medium text-muted">
          {items > 0 ? `${toBn(items)}টি পণ্য` : "কার্ট খালি"}
        </span>
      </span>
      <span className="block bg-forest px-2 py-[7px] text-center font-en text-[15px] font-bold tracking-wide text-white">
        <span key={subtotal} className="animate-fade block truncate">
          {taka(ready ? subtotal : 0)}
        </span>
      </span>
    </button>
  );
}
