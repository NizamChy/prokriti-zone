import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { SlideForm } from "../../slide-form";

export const metadata: Metadata = { title: "নতুন স্লাইড" };

async function Gate() {
  await requireAdmin();
  return <SlideForm />;
}

export default function NewSlide() {
  return (
    <>
      <Link href="/admin/home" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> হোমপেজ
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">নতুন স্লাইড যোগ করুন</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Gate />
      </Suspense>
    </>
  );
}
