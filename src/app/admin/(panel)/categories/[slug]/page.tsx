import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CircleCheck, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { getCategoryRow } from "@/lib/admin-products";
import { categoryImage } from "@/lib/catalog";
import { fromCategoryRow } from "@/lib/product-row";
import { deleteCategory } from "../../../content-actions";
import { DeleteButton } from "../../delete-button";
import { CategoryForm } from "../category-form";

export const metadata: Metadata = { title: "ক্যাটাগরি এডিট" };

async function Editor({ params, searchParams }: PageProps<"/admin/categories/[slug]">) {
  await requireAdmin();
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await getCategoryRow(slug);
  if (!category) notFound();

  return (
    <>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{category.name_bn}</h1>
        {category.active && (
          <Link href={`/category/${category.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            সাইটে দেখুন <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      {sp.created && (
        <p role="status" className="animate-rise mb-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
          <CircleCheck className="size-5" /> নতুন ক্যাটাগরি যোগ হয়েছে।
        </p>
      )}
      <CategoryForm category={category} currentImage={categoryImage(fromCategoryRow(category))} />
      <div className="mt-8 max-w-2xl">
        <DeleteButton
          action={deleteCategory}
          fields={{ slug: category.slug }}
          label="ক্যাটাগরি মুছে ফেলুন"
          warning="শুধু খালি ক্যাটাগরি মুছে ফেলা যায়। এতে পণ্য থাকলে আগে সেগুলো অন্য ক্যাটাগরিতে সরান। কিছুদিন লুকিয়ে রাখতে চাইলে “সাইটে দেখাবে” বন্ধ করুন।"
        />
      </div>
    </>
  );
}

export default function EditCategory(props: PageProps<"/admin/categories/[slug]">) {
  return (
    <>
      <Link href="/admin/categories" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> সব ক্যাটাগরি
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Editor {...props} />
      </Suspense>
    </>
  );
}
