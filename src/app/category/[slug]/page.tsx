import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { categories, getCategory, productsIn, toBn } from "@/lib/catalog";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const cat = getCategory((await params).slug);
  return cat ? { title: cat.nameBn, description: cat.blurb } : {};
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const list = productsIn(slug);

  return (
    <div className="container-pz py-10">
      <nav className="text-sm text-muted">
        <Link href="/" className="hover:text-gold-dark">হোম</Link> / <Link href="/shop" className="hover:text-gold-dark">সব পণ্য</Link> / {cat.nameBn}
      </nav>
      <div className="mt-4 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-gold-50 to-gold-light/60 p-6">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-4xl">{cat.icon}</span>
        <div>
          <h1 className="section-title">{cat.nameBn}</h1>
          <p className="text-muted">{cat.blurb} · {toBn(list.length)}টি পণ্য</p>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </div>
  );
}
