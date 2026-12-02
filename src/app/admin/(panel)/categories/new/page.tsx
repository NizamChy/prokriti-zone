import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { CategoryForm } from "../category-form";

export const metadata: Metadata = { title: "নতুন ক্যাটাগরি" };

async function Gate() {
  await requireAdmin();
  return <CategoryForm />;
}

export default function NewCategory() {
  return (
    <>
      <Link href="/admin/categories" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> সব ক্যাটাগরি
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">নতুন ক্যাটাগরি যোগ করুন</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Gate />
      </Suspense>
    </>
  );
}
