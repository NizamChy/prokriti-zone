import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, Leaf, Truck, Wallet } from "lucide-react";
import { BuyBox } from "@/components/buy-box";
import { ProductCard } from "@/components/product-card";
import { getCategory, isInStock, priceRange, productImage } from "@/lib/catalog";
import { getProduct, getProducts, productsIn } from "@/lib/products";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.nameBn} (${p.nameEn})`,
    description: p.short,
    openGraph: { images: [productImage(p)] },
  };
}

const promises = [
  { Icon: Leaf, text: "১০০% প্রাকৃতিক" },
  { Icon: Wallet, text: "ক্যাশ অন ডেলিভারি" },
  { Icon: Truck, text: "সারাদেশে ডেলিভারি" },
];

async function ProductPageContent({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const cat = getCategory(product.category);
  const related = (await productsIn(product.category)).filter((p) => p.slug !== slug).slice(0, 4);
  const { min, max } = priceRange(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.nameBn} (${product.nameEn})`,
    image: productImage(product).startsWith("http") ? productImage(product) : `${site.url}${productImage(product)}`,
    description: product.short,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BDT",
      lowPrice: min,
      highPrice: max,
      availability: isInStock(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-pz py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="ব্রেডক্রাম্ব" className="flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link href="/" className="hover:text-gold-dark">হোম</Link>
        <ChevronRight size={14} />
        <Link href={`/category/${cat?.slug}`} className="hover:text-gold-dark">{cat?.nameBn}</Link>
        <ChevronRight size={14} />
        <span className="text-ink">{product.nameBn}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div data-product-image className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-sand">
            <Image
              src={productImage(product)}
              alt={product.nameBn}
              fill
              priority
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
            />
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{product.nameBn}</h1>
          <p className="mt-2 font-en text-lg text-muted">{product.nameEn}</p>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">{product.short}</p>

          <BuyBox product={product} />

          <ul className="mt-6 grid grid-cols-3 gap-2">
            {promises.map(({ Icon, text }) => (
              <li key={text} className="flex flex-col items-center gap-2 rounded-lg border border-line p-3 text-center text-[13px] font-medium">
                <Icon size={22} strokeWidth={1.8} className="text-gold-dark" />
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-10 space-y-8">
            <section>
              <h2 className="text-xl font-bold">উপকারিতা</h2>
              <ul className="mt-4 space-y-3">
                {product.benefits.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-dark">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="text-xl font-bold">খাওয়ার ও ব্যবহারের নিয়ম</h2>
              <p className="mt-3 leading-relaxed text-ink/80">{product.usage}</p>
            </section>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="related-title">
          <h2 id="related-title" className="section-title">একই ধরনের আরও পণ্য</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

// params are read inside <Suspense> so navigation shows the skeleton instantly.
export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<div className="container-pz grid animate-pulse gap-8 py-8 lg:grid-cols-2"><div className="aspect-square rounded-lg bg-sand" /><div className="space-y-4"><div className="h-10 w-2/3 rounded bg-sand" /><div className="h-6 w-1/2 rounded bg-sand" /><div className="h-40 rounded bg-sand" /></div></div>}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
