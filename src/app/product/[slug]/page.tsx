import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard, ProductThumb } from "@/components/product-card";
import { BuyBox } from "@/components/buy-box";
import { getCategory, getProduct, products, productsIn } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: `${p.nameBn} (${p.nameEn})`, description: p.short } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const cat = getCategory(product.category);
  const related = productsIn(product.category).filter((p) => p.slug !== slug).slice(0, 4);

  return (
    <div className="container-pz py-10">
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-gold-dark">হোম</Link> /{" "}
        <Link href={`/category/${cat?.slug}`} className="hover:text-gold-dark">{cat?.nameBn}</Link> / {product.nameBn}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ProductThumb product={product} size="lg" />
        <div>
          <h1 className="text-3xl font-bold text-leaf-dark">{product.nameBn}</h1>
          <p className="mt-1 font-display text-muted">{product.nameEn}</p>
          <p className="mt-4 text-lg text-ink/85">{product.short}</p>
          <BuyBox product={product} />
          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
            <li className="rounded-xl bg-gold-50 p-3">🌿<br />১০০% প্রাকৃতিক</li>
            <li className="rounded-xl bg-gold-50 p-3">💵<br />ক্যাশ অন ডেলিভারি</li>
            <li className="rounded-xl bg-gold-50 p-3">🚚<br />সারাদেশে ডেলিভারি</li>
          </ul>
        </div>
      </div>

      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-leaf-dark">উপকারিতা</h2>
          <ul className="mt-4 space-y-2">
            {product.benefits.map((b) => (
              <li key={b} className="flex gap-2"><span className="text-gold">✔</span>{b}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-leaf-dark">খাওয়ার / ব্যবহারের নিয়ম</h2>
          <p className="mt-4 leading-relaxed text-ink/85">{product.usage}</p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title mb-6">আরও দেখুন</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
