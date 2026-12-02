import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllCategories } from "@/lib/admin-products";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "নতুন পণ্য" };

async function Gate() {
  await requireAdmin();
  return <ProductForm categories={await listAllCategories()} />;
}

export default function NewProduct() {
  return (
    <>
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> সব পণ্য
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">নতুন পণ্য যোগ করুন</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Gate />
      </Suspense>
    </>
  );
}
