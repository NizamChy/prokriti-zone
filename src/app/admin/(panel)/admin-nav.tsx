"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, House, LayoutGrid, Package, ReceiptText } from "lucide-react";

const links = [
  { href: "/admin/dashboard", label: "ড্যাশবোর্ড", Icon: ChartColumn, match: (p: string) => p.startsWith("/admin/dashboard") },
  { href: "/admin", label: "অর্ডার", Icon: ReceiptText, match: (p: string) => p === "/admin" || p.startsWith("/admin/orders") },
  { href: "/admin/products", label: "পণ্য", Icon: Package, match: (p: string) => p.startsWith("/admin/products") },
  { href: "/admin/categories", label: "ক্যাটাগরি", Icon: LayoutGrid, match: (p: string) => p.startsWith("/admin/categories") },
  { href: "/admin/home", label: "হোমপেজ", Icon: House, match: (p: string) => p.startsWith("/admin/home") },
];

export function AdminNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** Same links with no active state; shown while the pathname streams in. */
export function NavLinks({ pathname = "" }: { pathname?: string }) {
  return (
    <nav className="flex min-w-0 items-center gap-0.5 overflow-x-auto lg:gap-1" aria-label="অ্যাডমিন মেনু">
      {links.map(({ href, label, Icon, match }) => {
        const active = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            title={label}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${
              active ? "bg-gold-50 text-gold-dark" : "text-muted hover:text-ink"
            }`}
          >
            <Icon className="size-4" />
            <span className="hidden lg:inline">{label}</span>
            <span className="sr-only lg:hidden">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
