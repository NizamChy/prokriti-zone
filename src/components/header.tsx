"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { categories, toBn } from "@/lib/catalog";
import { site } from "@/lib/site";
import { useCart } from "./cart-provider";

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-leaf text-white text-sm">
        <div className="container-pz flex items-center justify-between gap-4 py-2">
          <p>🚚 সারা বাংলাদেশে ক্যাশ অন ডেলিভারি · ঢাকায় ডেলিভারি চার্জ মাত্র ৳৬০</p>
          <a href={`tel:${site.hotline}`} className="hidden sm:block whitespace-nowrap font-semibold">
            📞 {site.hotline}
          </a>
        </div>
      </div>

      <div className="container-pz flex items-center gap-4 py-3">
        <button
          className="md:hidden text-2xl text-leaf"
          aria-label="মেনু"
          onClick={() => setOpen((o) => !o)}
        >
          ☰
        </button>
        <Link href="/" className="shrink-0" aria-label={site.nameEn}>
          <Image src="/brand/logo.png" alt="প্রকৃতি জোন লোগো" width={120} height={80} priority className="h-14 w-auto" />
        </Link>

        <form onSubmit={search} className="hidden md:flex flex-1 max-w-xl mx-auto">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="পণ্য খুঁজুন… (যেমন: চিয়া সিড)"
            className="flex-1 rounded-l-full border-2 border-r-0 border-gold-light bg-cream px-5 py-2.5 outline-none focus:border-gold"
          />
          <button className="rounded-r-full bg-gold px-5 font-semibold text-white hover:bg-gold-dark">খুঁজুন</button>
        </form>

        <nav className="ml-auto flex items-center gap-4 text-sm font-medium">
          <Link href="/track-order" className="hidden lg:block hover:text-gold-dark">অর্ডার ট্র্যাক</Link>
          <Link href="/cart" className="relative flex items-center gap-1 rounded-full bg-gold-50 px-4 py-2 text-leaf-dark hover:bg-gold-light">
            🛒 <span className="hidden sm:inline">কার্ট</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs text-white">
                {toBn(count)}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <div className="border-t border-gold-light/60 hidden md:block">
        <nav className="container-pz flex items-center gap-6 overflow-x-auto py-2.5 text-[15px] font-medium text-leaf-dark">
          <Link href="/" className="hover:text-gold-dark">হোম</Link>
          <Link href="/shop" className="hover:text-gold-dark">সব পণ্য</Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="whitespace-nowrap hover:text-gold-dark">
              {c.nameBn}
            </Link>
          ))}
        </nav>
      </div>

      {open && (
        <div className="md:hidden border-t border-gold-light bg-white">
          <form onSubmit={search} className="container-pz flex py-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="পণ্য খুঁজুন…"
              className="flex-1 rounded-l-full border-2 border-r-0 border-gold-light px-4 py-2 outline-none"
            />
            <button className="rounded-r-full bg-gold px-4 text-white">খুঁজুন</button>
          </form>
          <nav className="container-pz grid grid-cols-2 gap-2 pb-4 text-leaf-dark">
            <Link onClick={() => setOpen(false)} href="/shop" className="rounded-lg bg-gold-50 px-3 py-2">সব পণ্য</Link>
            <Link onClick={() => setOpen(false)} href="/track-order" className="rounded-lg bg-gold-50 px-3 py-2">অর্ডার ট্র্যাক</Link>
            {categories.map((c) => (
              <Link key={c.slug} onClick={() => setOpen(false)} href={`/category/${c.slug}`} className="rounded-lg bg-gold-50 px-3 py-2">
                {c.icon} {c.nameBn}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
