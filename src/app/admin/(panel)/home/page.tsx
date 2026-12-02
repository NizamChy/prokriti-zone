import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, EyeOff, Plus, TriangleAlert } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllCategories, listAllProducts, listAllSlides } from "@/lib/admin-products";
import { bestDiscount, isInStock, productImage, toBn } from "@/lib/catalog";
import { fromRow } from "@/lib/product-row";
import { toggleSlide } from "../../content-actions";
import { Switch } from "../switch";
import { DealsForm, type DealOption } from "./deals-form";

export const metadata: Metadata = { title: "হোমপেজ" };

async function Home({ searchParams }: { searchParams: PageProps<"/admin/home">["searchParams"] }) {
  await requireAdmin();
  const [sp, slides, products, cats] = await Promise.all([searchParams, listAllSlides(), listAllProducts(), listAllCategories()]);
  const activeSlides = slides.filter((s) => s.active).length;

  const groups = cats
    .map((c) => ({
      name: c.name_bn,
      products: products
        .filter((r) => r.active && r.category === c.slug)
        .map((r): DealOption => {
          const p = fromRow(r);
          return { slug: r.slug, name: r.name_bn, image: productImage(p), discount: bestDiscount(p), soldOut: !isInStock(p), deal: r.deal };
        }),
    }))
    .filter((g) => g.products.length > 0);

  return (
    <>
      <h1 className="text-2xl font-bold">হোমপেজ</h1>
      <p className="mt-1 text-sm text-muted">উপরের বড় স্লাইডার আর “আজকের অফার” অংশ এখান থেকে বদলান।</p>

      {(sp.saved || sp.deleted) && (
        <p role="status" className="animate-rise mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
          <CircleCheck className="size-5" /> {sp.deleted ? "স্লাইড মুছে ফেলা হয়েছে।" : "স্লাইড যোগ হয়েছে।"}
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">স্লাইডার</h2>
            <p className="text-sm text-muted">চালু আছে {toBn(activeSlides)}টি · ছোট ক্রম নম্বরের স্লাইড আগে দেখাবে</p>
          </div>
          <Link href="/admin/home/slides/new" className="btn btn-gold">
            <Plus className="size-5" /> নতুন স্লাইড
          </Link>
        </div>
        {activeSlides === 0 && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
            <TriangleAlert className="size-4 shrink-0" /> কোনো স্লাইড চালু নেই, তাই আগের ডিফল্ট স্লাইডগুলো দেখাচ্ছে। অন্তত একটি স্লাইড চালু রাখুন।
          </p>
        )}
        {slides.length > 0 && (
          <ul className="mt-4 divide-y divide-line">
            {slides.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image_url}
                  alt=""
                  loading="lazy"
                  className={`aspect-[21/9] w-28 shrink-0 rounded-lg border border-line object-cover ${s.active ? "" : "opacity-50"}`}
                />
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/home/slides/${s.id}`} className="font-semibold hover:text-gold-dark">
                    {s.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    <span>ক্রম {toBn(s.sort)}</span>
                    {s.cta_label && <span>· বাটন: {s.cta_label}</span>}
                    {!s.active && (
                      <span className="inline-flex items-center gap-0.5 text-zinc-600">
                        <EyeOff className="size-3" />
                        বন্ধ
                      </span>
                    )}
                  </div>
                </div>
                <Switch action={toggleSlide} fields={{ id: s.id }} on={s.active} label="হোমপেজে দেখাবে" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-bold">আজকের অফার</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          যে পণ্যগুলো বাছাই করবেন, অফার অংশে সেগুলো ঘুরে ঘুরে দেখাবে (একবারে ৪টি)। কিছু বাছাই না করলে সবচেয়ে বেশি ছাড়ের পণ্যগুলো নিজে থেকে দেখাবে।
          স্টক শেষ হলে পণ্যটি অফারে দেখাবে না।
        </p>
        {groups.length === 0 ? (
          <p className="text-sm text-muted">সাইটে দেখানো কোনো পণ্য নেই।</p>
        ) : (
          <DealsForm groups={groups} />
        )}
      </section>
    </>
  );
}

export default function AdminHome({ searchParams }: PageProps<"/admin/home">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
      <Home searchParams={searchParams} />
    </Suspense>
  );
}
