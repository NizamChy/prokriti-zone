import Image from "next/image";
import Link from "next/link";
import { bestDiscount, firstAvailable, isInStock, priceRange, productImage, taka, toBn, type Product } from "@/lib/catalog";
import { QuickAdd } from "./quick-add";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { min, max } = priceRange(product);
  const off = bestDiscount(product);
  const href = `/product/${product.slug}`;
  const inStock = isInStock(product);

  return (
    <article className="group relative flex flex-col rounded-lg border border-line bg-white p-3 transition-[border-color,box-shadow] duration-300 hover:border-gold-light hover:shadow-soft sm:p-4">
      <Link href={href} className="relative block overflow-hidden rounded-md bg-sand" aria-label={product.nameBn}>
        <Image
          src={productImage(product)}
          alt={product.nameBn}
          width={480}
          height={480}
          priority={priority}
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
          className="aspect-square w-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-gold-gradient px-2 py-0.5 text-[12px] font-bold text-white">
            {toBn(off)}% ছাড়
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-1.5 text-center text-[13px] font-semibold text-white">স্টক শেষ</span>
        )}
        {product.isNew && (
          <span className="absolute right-2 top-2 rounded-md bg-forest px-2 py-0.5 text-[12px] font-bold text-white">নতুন</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-4 text-center">
        <p className="font-en text-[19px] font-bold text-ink sm:text-[21px]">
          {min === max ? taka(min) : `${taka(min)} – ${taka(max)}`}
        </p>
        <hr className="mx-auto my-3 w-full border-line" />
        <Link href={href} className="line-clamp-1 text-[15px] font-medium text-ink/75 hover:text-forest sm:text-base">
          {product.nameBn}
        </Link>
        <p className="mt-1 text-[13px] text-muted">{product.variants.map((v) => v.label).join(" / ")}</p>
        <div className="mt-auto space-y-2 pt-4">
          <QuickAdd slug={product.slug} label={firstAvailable(product).label} disabled={!inStock} />
          <Link href={href} className="block text-[15px] font-bold text-gold-dark hover:underline">
            বিস্তারিত দেখুন
          </Link>
        </div>
      </div>
    </article>
  );
}
