import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CircleCheck, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { getProductRow } from "@/lib/admin-products";
import { productImage } from "@/lib/catalog";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "পণ্য এডিট" };

const hasBundledImage = (slug: string) => existsSync(path.join(process.cwd(), "public", "images", "products", `${slug}.jpg`));

async function Editor({ params, searchParams }: PageProps<"/admin/products/[slug]">) {
  await requireAdmin();
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const product = await getProductRow(slug);
  if (!product) notFound();

  return (
    <>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{product.name_bn}</h1>
        {product.active && (
          <Link href={`/product/${product.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            সাইটে দেখুন <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      {sp.created && (
        <p role="status" className="animate-rise mb-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
          <CircleCheck className="size-5" /> নতুন পণ্য যোগ হয়েছে।
        </p>
      )}
      <ProductForm product={product} fallbackImage={hasBundledImage(product.slug) ? productImage({ slug: product.slug }) : undefined} />
    </>
  );
}

export default function EditProduct(props: PageProps<"/admin/products/[slug]">) {
  return (
    <>
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> সব পণ্য
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Editor {...props} />
      </Suspense>
    </>
  );
}
