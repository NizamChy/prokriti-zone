"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleCheck, ImagePlus, LoaderCircle } from "lucide-react";
import type { CategoryRow } from "@/lib/product-row";
import { saveCategory, type ContentFormState } from "../../content-actions";
import { shrinkImage } from "../shrink-image";

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none transition-colors focus:border-gold";
const labelCls = "mb-1.5 block text-sm font-semibold";

const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export function CategoryForm({ category, currentImage }: { category?: CategoryRow; currentImage?: string }) {
  const isNew = !category;
  const [state, formAction, pending] = useActionState<ContentFormState, FormData>(saveCategory, {});
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(false);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [shown, setShown] = useState(currentImage);
  const preview = photo?.url ?? shown;

  // After a save the new photo is on the server: keep showing it, but don't send it again.
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.ok && photo) {
      setShown(photo.url);
      setPhoto(null);
    }
  }

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      const blob = await shrinkImage(file, 800);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhotoError("এই ছবিটি পড়া যায়নি। JPG বা PNG ছবি দিন।");
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (photo) fd.set("image", photo.blob, "photo.webp");
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {category && <input type="hidden" name="original_slug" value={category.slug} />}

      <section className="space-y-4 self-start rounded-2xl border border-line bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>বাংলা নাম *</span>
            <input name="name_bn" required defaultValue={category?.name_bn} maxLength={60} className={field} placeholder="বাদাম" />
          </label>
          <label className="block">
            <span className={labelCls}>ইংরেজি নাম</span>
            <input
              name="name_en"
              defaultValue={category?.name_en}
              maxLength={60}
              onChange={(e) => {
                if (isNew && !slugTouched) setSlug(toSlug(e.target.value));
              }}
              className={`${field} font-en`}
              placeholder="Nuts"
            />
          </label>
        </div>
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
            placeholder="nuts"
          />
          <span className="mt-1 block font-en text-xs text-muted">/category/{slug || "…"}</span>
          {isNew && <span className="mt-0.5 block text-xs text-muted">পরে লিংক বদলানো যাবে না।</span>}
        </label>
        <label className="block">
          <span className={labelCls}>ছোট বিবরণ</span>
          <input name="blurb" defaultValue={category?.blurb} maxLength={200} className={field} placeholder="ক্যাটাগরির পাতায় নামের নিচে দেখাবে" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>ক্রম (ছোট সংখ্যা আগে দেখাবে)</span>
            <input name="sort" type="number" defaultValue={category?.sort ?? 100} className={`${field} font-en`} />
          </label>
          <label className="flex cursor-pointer items-start gap-3 sm:pt-8">
            <input type="checkbox" name="active" defaultChecked={category?.active ?? true} className="mt-1 size-4 accent-gold" />
            <span>
              <span className="block font-semibold">সাইটে দেখাবে</span>
              <span className="block text-xs text-muted">বন্ধ করলে মেনু থেকে লুকানো থাকবে</span>
            </span>
          </label>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">ছবি {isNew && "*"}</h2>
          <label className="group relative mt-3 block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-line bg-sand transition-colors hover:border-gold">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="aspect-square w-full object-cover" />
            ) : (
              <span className="grid aspect-square place-items-center text-muted">
                <ImagePlus className="size-10" strokeWidth={1.5} />
              </span>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-2 text-center text-sm font-semibold text-white">
              {preview ? "ছবি বদলান" : "ছবি দিন"}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="sr-only" />
          </label>
          <p className="mt-2 text-xs text-muted">মেনু ও হোমপেজের ক্যাটাগরি বৃত্তে দেখাবে। বর্গাকার ছবি দিন।</p>
          {photoError && <p className="mt-2 text-sm text-red-700">{photoError}</p>}
        </section>

        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
        )}
        <button disabled={pending} className="btn btn-gold w-full">
          {pending && <LoaderCircle className="size-5 animate-spin" />}
          {isNew ? "ক্যাটাগরি যোগ করুন" : "সেভ করুন"}
        </button>
        {state.ok && !pending && (
          <p role="status" className="animate-rise flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-4" /> {state.ok}
          </p>
        )}
      </aside>
    </form>
  );
}
