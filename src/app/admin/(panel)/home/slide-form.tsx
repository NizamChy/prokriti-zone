"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleCheck, ImagePlus, LoaderCircle } from "lucide-react";
import type { SlideRow } from "@/lib/product-row";
import { saveSlide, type ContentFormState } from "../../content-actions";
import { shrinkImage } from "../shrink-image";

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none transition-colors focus:border-gold";
const labelCls = "mb-1.5 block text-sm font-semibold";

export function SlideForm({ slide }: { slide?: SlideRow }) {
  const isNew = !slide;
  const [state, formAction, pending] = useActionState<ContentFormState, FormData>(saveSlide, {});
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [shown, setShown] = useState(slide?.image_url);
  const preview = photo?.url ?? shown;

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
      const blob = await shrinkImage(file, 1920);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhotoError("এই ছবিটি পড়া যায়নি। JPG বা PNG ছবি দিন।");
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (photo) fd.set("image", photo.blob, "slide.webp");
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      {slide && <input type="hidden" name="id" value={slide.id} />}

      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-bold">ছবি {isNew && "*"}</h2>
        <label className="group relative mt-3 block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-line bg-sand transition-colors hover:border-gold">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="aspect-[21/9] w-full object-cover" />
          ) : (
            <span className="grid aspect-[21/9] place-items-center text-muted">
              <ImagePlus className="size-10" strokeWidth={1.5} />
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-2 text-center text-sm font-semibold text-white">
            {preview ? "ছবি বদলান" : "ছবি দিন"}
          </span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="sr-only" />
        </label>
        <p className="mt-2 text-xs text-muted">চওড়া ছবি দিন (যেমন ১৯২০×৮০০)। বাম দিকে লেখা বসবে, তাই মূল জিনিসটা ডান দিকে থাকলে ভালো।</p>
        {photoError && <p className="mt-2 text-sm text-red-700">{photoError}</p>}
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <label className="block">
          <span className={labelCls}>শিরোনাম *</span>
          <input name="title" required defaultValue={slide?.title} maxLength={120} className={field} placeholder="প্রকৃতির খাঁটি স্বাদ" />
        </label>
        <label className="block">
          <span className={labelCls}>ছোট লেখা</span>
          <input name="text" defaultValue={slide?.text} maxLength={200} className={field} placeholder="শিরোনামের নিচে এক লাইন" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>বাটনের লেখা</span>
            <input name="cta_label" defaultValue={slide?.cta_label} maxLength={40} className={field} placeholder="এখনই কিনুন" />
          </label>
          <label className="block">
            <span className={labelCls}>বাটনের লিংক</span>
            <input name="cta_href" defaultValue={slide?.cta_href} maxLength={300} className={`${field} font-en`} placeholder="/category/nuts" />
          </label>
        </div>
        <p className="-mt-2 text-xs text-muted">বাটন না চাইলে দুটোই খালি রাখুন।</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>ক্রম (ছোট সংখ্যা আগে দেখাবে)</span>
            <input name="sort" type="number" defaultValue={slide?.sort ?? 100} className={`${field} font-en`} />
          </label>
          <label className="flex cursor-pointer items-start gap-3 sm:pt-8">
            <input type="checkbox" name="active" defaultChecked={slide?.active ?? true} className="mt-1 size-4 accent-gold" />
            <span className="font-semibold">হোমপেজে দেখাবে</span>
          </label>
        </div>
      </section>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={pending} className="btn btn-gold">
          {pending && <LoaderCircle className="size-5 animate-spin" />}
          {isNew ? "স্লাইড যোগ করুন" : "সেভ করুন"}
        </button>
        {state.ok && !pending && (
          <p role="status" className="animate-rise flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-4" /> {state.ok}
          </p>
        )}
      </div>
    </form>
  );
}
