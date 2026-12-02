"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, House, LayoutGrid, Package, ReceiptText, type LucideIcon } from "lucide-react";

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

/** The icon pulses and a gold line slides in under the link while its page is on the way. */
function LinkBody({ Icon, label }: { Icon: LucideIcon; label: string }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <Icon className={`size-4 ${pending ? "animate-pulse text-gold-dark" : ""}`} />
      <span className="hidden lg:inline">{label}</span>
      <span className="sr-only lg:hidden">{label}</span>
      <span
        aria-hidden
        className={`absolute inset-x-2 -bottom-px h-0.5 origin-left rounded-full bg-gold transition-transform duration-500 ${
          pending ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </>
  );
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
            className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-[color,background-color,transform] duration-200 active:scale-95 ${
              active ? "bg-gold-50 text-gold-dark" : "text-muted hover:bg-white hover:text-ink"
            }`}
          >
            <LinkBody Icon={Icon} label={label} />
          </Link>
        );
      })}
    </nav>
  );
}
