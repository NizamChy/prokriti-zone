import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/category-chips";
import { ProductCard } from "@/components/product-card";
import { categories, categoryImage, getCategory, toBn } from "@/lib/catalog";
import { productsIn } from "@/lib/products";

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
  const list = await productsIn(slug);

  return (
    <div className="container-pz pt-3">
      <header className="relative isolate overflow-hidden rounded-lg bg-ink px-6 py-14 text-white sm:px-12 sm:py-20">
        <Image src={categoryImage(cat)} alt="" fill priority sizes="1240px" className="-z-10 object-cover opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
        <h1 className="animate-rise text-4xl font-bold sm:text-5xl">{cat.nameBn}</h1>
        <p className="animate-rise mt-3 text-lg text-white/80 [animation-delay:100ms]">
          {cat.blurb}। {toBn(list.length)}টি পণ্য
        </p>
      </header>
      <div className="mt-8">
        <CategoryChips active={slug} />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {list.map((p, i) => <ProductCard key={p.slug} product={p} priority={i < 4} />)}
      </div>
    </div>
  );
}
