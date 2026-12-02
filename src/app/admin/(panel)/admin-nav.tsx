"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid, Package, ReceiptText } from "lucide-react";

const links = [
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
    <nav className="flex items-center gap-1" aria-label="অ্যাডমিন মেনু">
      {links.map(({ href, label, Icon, match }) => {
        const active = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              active ? "bg-gold-50 text-gold-dark" : "text-muted hover:text-ink"
            }`}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
