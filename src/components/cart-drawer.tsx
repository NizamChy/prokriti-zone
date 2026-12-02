"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { taka, toBn } from "@/lib/catalog";
import { useCart } from "./cart-provider";

export function CartDrawer() {
  const { lines, subtotal, count, drawerOpen, setDrawerOpen, setQty, remove } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  const close = () => setDrawerOpen(false);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        onClick={close}
        className={`absolute inset-0 bg-ink/50 backdrop-blur-[2px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="শপিং কার্ট"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col bg-white shadow-2xl transition-transform duration-[400ms] ease-[var(--ease-out-soft)] ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold">আপনার কার্ট ({toBn(count)})</h2>
          <button onClick={close} aria-label="কার্ট বন্ধ করুন" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand">
            <X size={22} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-gold-50 text-gold">
              <ShoppingBag size={36} />
            </span>
            <p className="text-muted">কার্টে এখনো কোনো পণ্য নেই।</p>
            <Link href="/shop" onClick={close} className="btn btn-gold">পণ্য দেখুন</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.slug + l.label} className="flex gap-4 py-4">
                  <Link href={`/product/${l.slug}`} onClick={close} className="shrink-0">
                    <Image src={l.image} alt={l.nameBn} width={80} height={80} className="h-20 w-20 rounded-xl object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/product/${l.slug}`} onClick={close} className="font-semibold leading-snug hover:text-forest">
                        {l.nameBn}
                      </Link>
                      <button onClick={() => remove(l.slug, l.label)} aria-label="মুছে ফেলুন" className="text-muted hover:text-red-600">
                        <Trash2 size={17} />
                      </button>
                    </div>
                    <p className="text-sm text-muted">{l.label}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button onClick={() => setQty(l.slug, l.label, l.qty - 1)} aria-label="কমান" className="grid h-8 w-8 place-items-center">
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{toBn(l.qty)}</span>
                        <button onClick={() => setQty(l.slug, l.label, l.qty + 1)} disabled={l.qty >= l.max} aria-label="বাড়ান" className="grid h-8 w-8 place-items-center disabled:opacity-30">
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="font-bold text-gold-dark">{taka(l.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-line p-5">
              <div className="flex justify-between text-lg">
                <span>সাবটোটাল</span>
                <span className="font-bold">{taka(subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">ডেলিভারি চার্জ চেকআউটে যোগ হবে।</p>
              <Link href="/checkout" onClick={close} className="btn btn-gold mt-4 w-full text-[17px]">
                অর্ডার করুন
              </Link>
              <Link href="/cart" onClick={close} className="mt-3 block text-center text-sm font-medium text-forest hover:underline">
                পুরো কার্ট দেখুন
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
