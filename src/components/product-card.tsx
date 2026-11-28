import Link from "next/link";
import { discountPercent, effectivePrice, getCategory, taka, toBn, type Product } from "@/lib/catalog";
import { QuickAdd } from "./quick-add";

export function ProductThumb({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const cat = getCategory(product.category);
  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-gold-50 via-white to-gold-light/70 ${
        size === "lg" ? "aspect-square rounded-3xl" : "aspect-square"
      }`}
    >
      <span className={size === "lg" ? "text-[9rem]" : "text-6xl"} aria-hidden>
        {cat?.icon}
      </span>
      <span className="absolute bottom-3 left-3 right-3 truncate text-center text-xs font-semibold text-leaf-dark/70">
        {product.nameEn}
      </span>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const first = product.variants[0];
  const off = discountPercent(first);
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gold-light/70 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/product/${product.slug}`} className="relative block">
        <ProductThumb product={product} />
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-white">
            -{toBn(off)}%
          </span>
        )}
        {product.isNew && (
          <span className="absolute right-3 top-3 rounded-full bg-leaf px-2.5 py-1 text-xs font-bold text-white">নতুন</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/product/${product.slug}`} className="font-semibold text-ink hover:text-leaf">
          {product.nameBn}
        </Link>
        <p className="mt-0.5 text-xs text-muted">{first.label} থেকে শুরু</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gold-dark">{taka(effectivePrice(first))}</span>
          {first.salePrice && <span className="text-sm text-muted line-through">{taka(first.price)}</span>}
        </div>
        <div className="mt-auto pt-3">
          <QuickAdd slug={product.slug} label={first.label} />
        </div>
      </div>
    </div>
  );
}
