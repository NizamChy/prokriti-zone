import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck } from "lucide-react";
import { ClearCart } from "./clear-cart";
import { taka } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "অর্ডার সফল", robots: { index: false } };

async function OrderDetails({ searchParams }: { searchParams: PageProps<"/order-success">["searchParams"] }) {
  const { order, total } = await searchParams;
  const totalNum = Number(total);
  return (
    <>
      {typeof order === "string" && (
        <p className="mt-4">
          অর্ডার নম্বর: <b className="text-gold-dark">{order}</b>
        </p>
      )}
      {Number.isFinite(totalNum) && totalNum > 0 && (
        <p className="mt-1">মোট (ক্যাশ অন ডেলিভারি): <b>{taka(totalNum)}</b></p>
      )}
    </>
  );
}

export default function OrderSuccess({ searchParams }: PageProps<"/order-success">) {
  return (
    <div className="container-pz py-16">
      <ClearCart />
      <div className="mx-auto max-w-lg rounded-lg border border-line bg-white p-10 text-center shadow-soft">
        <span className="animate-bump mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold-50 text-gold-dark"><CircleCheck size={44} strokeWidth={1.8} /></span>
        <h1 className="mt-4 text-2xl font-bold text-ink">ধন্যবাদ! আপনার অর্ডারটি গ্রহণ করা হয়েছে</h1>
        <Suspense>
          <OrderDetails searchParams={searchParams} />
        </Suspense>
        <p className="mt-4 text-muted">
          আমাদের প্রতিনিধি শীঘ্রই আপনাকে ফোন করে অর্ডার নিশ্চিত করবেন। প্রয়োজনে কল করুন {site.hotline}।
        </p>
        <Link href="/shop" className="btn btn-gold mt-8">আরও কেনাকাটা করুন</Link>
      </div>
    </div>
  );
}
