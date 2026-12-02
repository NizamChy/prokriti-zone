"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Phone, Search, ShoppingBag, Truck, X } from "lucide-react";
import { categoryImage, toBn, type Category } from "@/lib/catalog";
import { site } from "@/lib/site";
import { useCart } from "./cart-provider";

const nav = [
  { href: "/", label: "হোম" },
  { href: "/shop", label: "সব পণ্য" },
  { href: "/category/combo", label: "কম্বো অফার" },
  { href: "/about", label: "আমাদের সম্পর্কে" },
];

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
        onDone?.();
      }}
      className="flex h-11 w-full items-center rounded-full bg-white pl-5 pr-1.5 ring-1 ring-black/5"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        aria-label="পণ্য খুঁজুন"
        placeholder="পণ্য খুঁজুন…"
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
      />
      <button aria-label="খুঁজুন" className="grid h-8 w-8 place-items-center rounded-full text-ink hover:bg-gold-50">
        <Search size={18} strokeWidth={2.2} />
      </button>
    </form>
  );
}

function CartButton() {
  const { count, bumpKey, setDrawerOpen } = useCart();
  return (
    <button
      onClick={() => setDrawerOpen(true)}
      data-cart-target
      aria-label={`কার্ট, ${toBn(count)}টি পণ্য`}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-forest ring-1 ring-black/5 transition hover:scale-105 lg:hidden"
    >
      <span key={`i${bumpKey}`} data-cart-icon className={`grid place-items-center ${bumpKey ? "animate-cart-pop" : ""}`}>
        <ShoppingBag size={20} strokeWidth={2} />
      </span>
      {count > 0 && (
        <span
          key={bumpKey}
          className="animate-bump absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1 font-en text-[11px] font-bold text-white"
        >
          {toBn(count)}
        </span>
      )}
    </button>
  );
}

export function Header({ categories }: { categories: Category[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <>
      <div className="bg-forest text-[13px] text-white/90">
        <div className="container-pz flex h-9 items-center justify-between gap-4">
          <p className="flex items-center gap-2 truncate">
            <Truck size={15} className="shrink-0 text-gold-light" />
            সারা বাংলাদেশে ক্যাশ অন ডেলিভারি, ঢাকায় ডেলিভারি চার্জ ৳৬০
          </p>
          <a href={`tel:${site.hotline}`} className="hidden items-center gap-1.5 font-en font-semibold sm:flex hover:text-gold-light">
            <Phone size={14} /> {site.hotline}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 pt-3 pb-2 transition-[padding] duration-300" data-scrolled={scrolled}>
        <div className="container-pz">
          <div
            className={`relative flex items-center gap-3 rounded-[28px] bg-gold-gradient px-3 transition-all duration-300 md:rounded-full md:px-6 ${
              scrolled ? "h-[64px] shadow-lift" : "h-[76px]"
            }`}
          >
            {/* Mobile: menu */}
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="grid h-11 w-11 place-items-center rounded-full text-white hover:bg-white/15 lg:hidden"
            >
              <Menu size={24} />
            </button>

            {/* Desktop: nav */}
            <nav className="hidden flex-1 items-center gap-7 text-[16px] font-medium text-white lg:flex" aria-label="প্রধান মেনু">
              {nav.slice(0, 2).map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`relative py-2 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded after:bg-white after:transition-transform after:duration-300 ${
                    pathname === n.href ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {n.label}
                </Link>
              ))}
              <div className="group relative">
                <button className="flex items-center gap-1 py-2" aria-haspopup="true">
                  ক্যাটাগরি <ChevronDown size={16} className="transition group-hover:rotate-180" />
                </button>
                <div className="invisible absolute left-0 top-full w-[560px] translate-y-2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-3 text-ink shadow-lift ring-1 ring-black/5">
                    {categories.map((c) => (
                      <Link key={c.slug} href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-gold-50">
                        <Image src={categoryImage(c)} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                        <span className="text-[14px] font-medium leading-tight">{c.nameBn}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              {nav.slice(2).map((n) => (
                <Link key={n.href} href={n.href} className="hidden py-2 xl:block hover:opacity-80">
                  {n.label}
                </Link>
              ))}
            </nav>

            {/* Logo */}
            <Link
              href="/"
              aria-label="প্রকৃতি জোন হোম"
              className="absolute left-1/2 -translate-x-1/2 transition-transform hover:scale-[1.04]"
            >
              <Image
                src="/brand/logo.png"
                alt="প্রকৃতি জোন"
                width={154}
                height={120}
                priority
                className={`w-auto drop-shadow-[0_1px_2px_rgba(255,255,255,0.45)] transition-all duration-300 ${scrolled ? "h-12" : "h-[64px]"}`}
              />
            </Link>

            {/* Right side */}
            <div className="ml-auto flex flex-1 items-center justify-end gap-2.5">
              <div className="hidden w-full max-w-[300px] lg:block">
                <SearchBox />
              </div>
              <CartButton />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-[var(--ease-out-soft)] ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line p-4">
            <Image src="/brand/logo.png" alt="প্রকৃতি জোন" width={154} height={120} className="h-14 w-auto" />
            <button onClick={() => setMenuOpen(false)} aria-label="মেনু বন্ধ করুন" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand">
              <X size={22} />
            </button>
          </div>
          <div className="bg-gold-gradient p-3">
            <SearchBox onDone={() => setMenuOpen(false)} />
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-3 font-semibold hover:bg-sand">
                {n.label}
              </Link>
            ))}
            <p className="mt-3 px-3 text-sm text-muted">ক্যাটাগরি</p>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-sand"
              >
                <Image src={categoryImage(c)} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                {c.nameBn}
              </Link>
            ))}
          </nav>
          <a href={`tel:${site.hotline}`} className="m-4 btn btn-gold">
            <Phone size={18} /> কল করুন {site.hotline}
          </a>
        </aside>
      </div>
    </>
  );
}
