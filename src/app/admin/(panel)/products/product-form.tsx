"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleCheck, ImagePlus, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { categories } from "@/lib/catalog";
import type { ProductRow } from "@/lib/product-row";
import { saveProduct, type ProductFormState } from "../../product-actions";

type VariantDraft = { key: number; label: string; price: string; salePrice: string };

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none transition-colors focus:border-gold";
const labelCls = "mb-1.5 block text-sm font-semibold";

const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Shrink big phone photos in the browser: max 1200px, WEBP, so uploads stay small. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/webp", 0.85),
  );
}

export function ProductForm({ product, fallbackImage }: { product?: ProductRow; fallbackImage?: string }) {
  const isNew = !product;
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [nameEn, setNameEn] = useState(product?.name_en ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(false);
  const initialVariants = product?.variants.length ? product.variants : [{ label: "", price: 0 }];
  // Keys for rows added later continue after the initial rows (0..n-1).
  const nextKey = useRef(initialVariants.length);
  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    initialVariants.map((v, i) => ({
      key: i,
      label: v.label,
      price: v.price ? String(v.price) : "",
      salePrice: "salePrice" in v && v.salePrice ? String(v.salePrice) : "",
    })),
  );
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const preview = photo?.url ?? (removeImage ? fallbackImage : (product?.image_url ?? fallbackImage));

  const setVariant = (key: number, patch: Partial<VariantDraft>) =>
    setVariants((list) => list.map((v) => (v.key === key ? { ...v, ...patch } : v)));

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      const blob = await shrink(file);
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      setRemoveImage(false);
    } catch {
      setPhotoError("এই ছবিটি পড়া যায়নি। JPG বা PNG ছবি দিন।");
    }
  }

  // onSubmit + startTransition instead of <form action>: React would otherwise
  // reset every field after the action, wiping the admin edits on a validation error.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set(
      "variants",
      JSON.stringify(variants.map((v) => ({ label: v.label, price: Number(v.price), salePrice: v.salePrice ? Number(v.salePrice) : "" }))),
    );
    if (photo) fd.set("image", photo.blob, "photo.webp");
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {product && <input type="hidden" name="original_slug" value={product.slug} />}

      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">মূল তথ্য</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>বাংলা নাম *</span>
              <input name="name_bn" required defaultValue={product?.name_bn} maxLength={120} className={field} placeholder="চিয়া সিড" />
            </label>
            <label className="block">
              <span className={labelCls}>ইংরেজি নাম</span>
              <input
                name="name_en"
                value={nameEn}
                maxLength={120}
                onChange={(e) => {
                  setNameEn(e.target.value);
                  if (isNew && !slugTouched) setSlug(toSlug(e.target.value));
                }}
                className={`${field} font-en`}
                placeholder="Chia Seed"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelCls}>লিংক (slug) *</span>
              <input
                name="slug"
                required
                value={slug}
                readOnly={!isNew}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(toSlug(e.target.value));
                }}
                className={`${field} font-en ${isNew ? "" : "bg-sand text-muted"}`}
                placeholder="chia-seed"
              />
              <span className="mt-1 block font-en text-xs text-muted">/product/{slug || "…"}</span>
            </label>
            <label className="block">
              <span className={labelCls}>ক্যাটাগরি *</span>
              <select name="category" required defaultValue={product?.category ?? ""} className={field}>
                <option value="" disabled>নির্বাচন করুন</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.nameBn}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className={labelCls}>ছোট বিবরণ</span>
            <input name="short" defaultValue={product?.short} maxLength={300} className={field} placeholder="এক লাইনে পণ্যটি কী এবং কেন ভালো" />
          </label>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">ওজন ও দাম</h2>
          <p className="mt-1 text-sm text-muted">ছাড় না থাকলে ছাড়ের দাম খালি রাখুন।</p>
          <div className="mt-4 space-y-3">
            <div className="hidden grid-cols-[1fr_1fr_1fr_40px] gap-3 text-xs font-semibold text-muted sm:grid">
              <span>ওজন / সাইজ</span>
              <span>আসল দাম (৳)</span>
              <span>ছাড়ের দাম (৳)</span>
            </div>
            {variants.map((v) => (
              <div key={v.key} className="grid grid-cols-2 gap-3 rounded-xl bg-sand/60 p-3 sm:grid-cols-[1fr_1fr_1fr_40px] sm:bg-transparent sm:p-0">
                <input
                  aria-label="ওজন"
                  required
                  value={v.label}
                  onChange={(e) => setVariant(v.key, { label: e.target.value })}
                  maxLength={30}
                  placeholder="250g"
                  className={`${field} col-span-2 font-en sm:col-span-1`}
                />
                <input
                  aria-label="আসল দাম"
                  required
                  inputMode="numeric"
                  value={v.price}
                  onChange={(e) => setVariant(v.key, { price: e.target.value.replace(/\D/g, "") })}
                  placeholder="400"
                  className={`${field} font-en`}
                />
                <input
                  aria-label="ছাড়ের দাম"
                  inputMode="numeric"
                  value={v.salePrice}
                  onChange={(e) => setVariant(v.key, { salePrice: e.target.value.replace(/\D/g, "") })}
                  placeholder="350"
                  className={`${field} font-en`}
                />
                <button
                  type="button"
                  disabled={variants.length === 1}
                  onClick={() => setVariants((list) => list.filter((x) => x.key !== v.key))}
                  aria-label="এই ওজন মুছুন"
                  className="col-span-2 grid h-10 place-items-center rounded-lg text-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-30 sm:col-span-1 sm:h-auto"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
          {variants.length < 10 && (
            <button
              type="button"
              onClick={() => setVariants((list) => [...list, { key: nextKey.current++, label: "", price: "", salePrice: "" }])}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-gold-dark hover:bg-gold-50"
            >
              <Plus className="size-4" /> আরেকটি ওজন যোগ করুন
            </button>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">বিস্তারিত</h2>
          <label className="block">
            <span className={labelCls}>উপকারিতা (প্রতি লাইনে একটি, সর্বোচ্চ ৮টি)</span>
            <textarea name="benefits" rows={4} defaultValue={product?.benefits.join("\n")} className={field} />
          </label>
          <label className="block">
            <span className={labelCls}>ব্যবহারবিধি</span>
            <textarea name="usage" rows={3} defaultValue={product?.usage} maxLength={2000} className={field} />
          </label>
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">ছবি</h2>
          <label className="group relative mt-3 block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-line bg-sand transition-colors hover:border-gold">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="aspect-square w-full object-cover" />
            ) : (
              <span className="grid aspect-square place-items-center text-muted">
                <ImagePlus className="size-10" strokeWidth={1.5} />
              </span>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-2 text-center text-sm font-semibold text-white opacity-90 transition-opacity group-hover:opacity-100">
              {preview ? "ছবি বদলান" : "ছবি দিন"}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="sr-only" />
          </label>
          <p className="mt-2 text-xs text-muted">বর্গাকার (১:১) ছবি সবচেয়ে ভালো দেখায়। বড় ছবি নিজে থেকেই ছোট হয়ে যাবে।</p>
          {photoError && <p className="mt-2 text-sm text-red-700">{photoError}</p>}
          {product?.image_url && fallbackImage && !photo && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" name="remove_image" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} className="accent-gold" />
              আপলোড করা ছবি সরিয়ে আগের ছবি দেখান
            </label>
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">অবস্থা</h2>
          {[
            { name: "active", label: "সাইটে দেখাবে", hint: "বন্ধ করলে পণ্যটি সাইট থেকে লুকানো থাকবে", on: product?.active ?? true },
            { name: "in_stock", label: "স্টকে আছে", hint: "বন্ধ করলে \"স্টক শেষ\" দেখাবে, অর্ডার নেওয়া যাবে না", on: product?.in_stock ?? true },
            { name: "best_seller", label: "বেস্ট সেলার", hint: "হোমপেজের বেস্ট সেলার অংশে দেখাবে", on: product?.best_seller ?? false },
            { name: "is_new", label: "নতুন", hint: "কার্ডে \"নতুন\" ব্যাজ দেখাবে", on: product?.is_new ?? false },
          ].map((f) => (
            <label key={f.name} className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" name={f.name} defaultChecked={f.on} className="mt-1 size-4 accent-gold" />
              <span>
                <span className="block font-semibold">{f.label}</span>
                <span className="block text-xs text-muted">{f.hint}</span>
              </span>
            </label>
          ))}
          <label className="block pt-2">
            <span className={labelCls}>ক্রম (ছোট সংখ্যা আগে দেখাবে)</span>
            <input name="sort" type="number" defaultValue={product?.sort ?? 1000} className={`${field} font-en`} />
          </label>
        </section>

        <div className="space-y-3">
          {state.error && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
          )}
          <button disabled={pending} className="btn btn-gold w-full">
            {pending && <LoaderCircle className="size-5 animate-spin" />}
            {isNew ? "পণ্য যোগ করুন" : "সেভ করুন"}
          </button>
          {state.ok && !pending && (
            <p role="status" className="animate-rise flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-700">
              <CircleCheck className="size-4" /> {state.ok}
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
