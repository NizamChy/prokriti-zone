import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { getSlideRow } from "@/lib/admin-products";
import { deleteSlide } from "../../../../content-actions";
import { DeleteButton } from "../../../delete-button";
import { SlideForm } from "../../slide-form";

export const metadata: Metadata = { title: "স্লাইড এডিট" };

async function Editor({ params }: PageProps<"/admin/home/slides/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const slide = await getSlideRow(id);
  if (!slide) notFound();

  return (
    <>
      <h1 className="mt-3 mb-6 text-2xl font-bold">স্লাইড এডিট</h1>
      <SlideForm slide={slide} />
      <div className="mt-8 max-w-3xl">
        <DeleteButton
          action={deleteSlide}
          fields={{ id: slide.id }}
          label="স্লাইড মুছে ফেলুন"
          warning="স্লাইড ও এর ছবি চিরতরে মুছে যাবে। কিছুদিন লুকিয়ে রাখতে চাইলে “হোমপেজে দেখাবে” বন্ধ করুন।"
        />
      </div>
    </>
  );
}

export default function EditSlide(props: PageProps<"/admin/home/slides/[id]">) {
  return (
    <>
      <Link href="/admin/home" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> হোমপেজ
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-line/60" />}>
        <Editor {...props} />
      </Suspense>
    </>
  );
}
