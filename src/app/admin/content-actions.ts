"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { removeStoredImages, uploadImage } from "@/lib/admin-storage";
import { CATEGORIES_TAG, SLIDES_TAG } from "@/lib/products";
import { serviceClient } from "@/lib/supabase/service";

export type ContentFormState = { error?: string; ok?: string };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const UUID = /^[0-9a-f-]{36}$/i;

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const photo = (form: FormData) => {
  const f = form.get("image");
  return f instanceof File && f.size > 0 ? f : null;
};

// ------------------------------------------------------------------ categories

function refreshCategories() {
  updateTag(CATEGORIES_TAG);
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
}

export async function saveCategory(_prev: ContentFormState, form: FormData): Promise<ContentFormState> {
  await requireAdmin();
  const original = text(form, "original_slug");
  const isNew = !original;
  const slug = isNew ? text(form, "slug").toLowerCase() : original;
  const nameBn = text(form, "name_bn");
  const nameEn = text(form, "name_en");
  const blurb = text(form, "blurb");
  const sort = Math.trunc(Number(form.get("sort") ?? 0)) || 0;
  const active = form.get("active") === "on";

  if (!SLUG.test(slug) || slug.length > 60) return { error: "লিংক (slug) শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - দিয়ে লিখুন।" };
  if (nameBn.length < 2 || nameBn.length > 60) return { error: "বাংলা নাম দিন (৬০ অক্ষরের মধ্যে)।" };
  if (nameEn.length > 60) return { error: "ইংরেজি নাম ৬০ অক্ষরের মধ্যে রাখুন।" };
  if (blurb.length > 200) return { error: "ছোট বিবরণ ২০০ অক্ষরের মধ্যে রাখুন।" };

  const db = serviceClient();
  let previous: { image_url: string | null; cover: string | null } | null = null;
  if (!isNew) {
    const { data } = await db.from("categories").select("image_url, cover").eq("slug", slug).maybeSingle();
    if (!data) return { error: "ক্যাটাগরিটি পাওয়া যায়নি।" };
    previous = data;
  }

  let imageUrl: string | undefined;
  const file = photo(form);
  if (file) {
    const res = await uploadImage(slug, file, "categories");
    if (typeof res !== "string") return res;
    imageUrl = res;
  } else if (isNew) {
    return { error: "ক্যাটাগরির একটি ছবি দিন।" };
  }

  const row = { name_bn: nameBn, name_en: nameEn, blurb, sort, active, ...(imageUrl && { image_url: imageUrl }) };

  if (isNew) {
    const { error } = await db.from("categories").insert({ slug, ...row });
    if (error) {
      await removeStoredImages([imageUrl]);
      if (error.code === "23505") return { error: `"${slug}" লিংকে আগে থেকেই একটি ক্যাটাগরি আছে।` };
      console.error("[admin] category insert failed", error);
      return { error: "ক্যাটাগরি সেভ করা যায়নি।" };
    }
    refreshCategories();
    redirect(`/admin/categories/${slug}?created=1`);
  }

  const { error } = await db.from("categories").update(row).eq("slug", slug);
  if (error) {
    await removeStoredImages([imageUrl]);
    console.error("[admin] category update failed", error);
    return { error: "ক্যাটাগরি সেভ করা যায়নি।" };
  }
  if (imageUrl) await removeStoredImages([previous?.image_url]);
  refreshCategories();
  return { ok: "সেভ হয়েছে। সাইটের মেনুতে সাথে সাথে দেখা যাবে।" };
}

export async function deleteCategory(_prev: ContentFormState, form: FormData): Promise<ContentFormState> {
  await requireAdmin();
  const slug = text(form, "slug");
  if (!SLUG.test(slug)) return { error: "ক্যাটাগরিটি পাওয়া যায়নি।" };
  const db = serviceClient();
  const { count } = await db.from("products").select("slug", { count: "exact", head: true }).eq("category", slug);
  if (count) return { error: `এই ক্যাটাগরিতে ${count}টি পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে সরান বা মুছে ফেলুন।` };

  const { data, error } = await db.from("categories").delete().eq("slug", slug).select("name_bn, image_url").maybeSingle();
  if (error) {
    // 23503: a product was added to it in the meantime.
    if (error.code === "23503") return { error: "এই ক্যাটাগরিতে পণ্য আছে, তাই মুছে ফেলা যাবে না।" };
    console.error("[admin] category delete failed", error);
    return { error: "ক্যাটাগরি মুছে ফেলা যায়নি।" };
  }
  if (!data) return { error: "ক্যাটাগরিটি আগেই মুছে ফেলা হয়েছে।" };
  await removeStoredImages([data.image_url]);
  refreshCategories();
  redirect(`/admin/categories?deleted=${encodeURIComponent(data.name_bn)}`);
}

export async function toggleCategory(form: FormData) {
  await requireAdmin();
  const slug = text(form, "slug");
  if (!SLUG.test(slug)) return;
  const { error } = await serviceClient().from("categories").update({ active: form.get("value") === "true" }).eq("slug", slug);
  if (error) console.error("[admin] category toggle failed", error);
  refreshCategories();
}

// ------------------------------------------------------------------ hero slides

function refreshSlides() {
  updateTag(SLIDES_TAG);
  revalidatePath("/admin/home");
}

/** Internal path ("/shop") or a full https link; empty means no button. */
const validHref = (h: string) => h === "" || /^\/[^\s]*$/.test(h) || /^https:\/\/[^\s]+$/.test(h);

export async function saveSlide(_prev: ContentFormState, form: FormData): Promise<ContentFormState> {
  await requireAdmin();
  const id = text(form, "id");
  const isNew = !id;
  if (!isNew && !UUID.test(id)) return { error: "স্লাইডটি পাওয়া যায়নি।" };
  const title = text(form, "title");
  const body = text(form, "text");
  const ctaLabel = text(form, "cta_label");
  const ctaHref = text(form, "cta_href");
  const sort = Math.trunc(Number(form.get("sort") ?? 0)) || 0;
  const active = form.get("active") === "on";

  if (title.length < 2 || title.length > 120) return { error: "শিরোনাম দিন (১২০ অক্ষরের মধ্যে)।" };
  if (body.length > 200) return { error: "লেখা ২০০ অক্ষরের মধ্যে রাখুন।" };
  if (ctaLabel.length > 40) return { error: "বাটনের লেখা ৪০ অক্ষরের মধ্যে রাখুন।" };
  if (!validHref(ctaHref)) return { error: "বাটনের লিংক / দিয়ে শুরু করুন (যেমন /shop) অথবা পুরো https:// লিংক দিন।" };
  if (Boolean(ctaLabel) !== Boolean(ctaHref)) return { error: "বাটন দেখাতে লেখা ও লিংক দুটোই দিন, না চাইলে দুটোই খালি রাখুন।" };

  const db = serviceClient();
  let previousImage: string | null = null;
  if (!isNew) {
    const { data } = await db.from("slides").select("image_url").eq("id", id).maybeSingle();
    if (!data) return { error: "স্লাইডটি পাওয়া যায়নি।" };
    previousImage = data.image_url;
  }

  let imageUrl: string | undefined;
  const file = photo(form);
  if (file) {
    const res = await uploadImage("slide", file, "slides");
    if (typeof res !== "string") return res;
    imageUrl = res;
  } else if (isNew) {
    return { error: "স্লাইডের একটি ছবি দিন।" };
  }

  const row = { title, text: body, cta_label: ctaLabel, cta_href: ctaHref, sort, active, ...(imageUrl && { image_url: imageUrl }) };

  if (isNew) {
    const { error } = await db.from("slides").insert(row);
    if (error) {
      await removeStoredImages([imageUrl]);
      console.error("[admin] slide insert failed", error);
      return { error: "স্লাইড সেভ করা যায়নি।" };
    }
    refreshSlides();
    redirect("/admin/home?saved=1");
  }

  const { error } = await db.from("slides").update(row).eq("id", id);
  if (error) {
    await removeStoredImages([imageUrl]);
    console.error("[admin] slide update failed", error);
    return { error: "স্লাইড সেভ করা যায়নি।" };
  }
  if (imageUrl) await removeStoredImages([previousImage]);
  refreshSlides();
  return { ok: "সেভ হয়েছে। হোমপেজে সাথে সাথে দেখা যাবে।" };
}

export async function deleteSlide(_prev: ContentFormState, form: FormData): Promise<ContentFormState> {
  await requireAdmin();
  const id = text(form, "id");
  if (!UUID.test(id)) return { error: "স্লাইডটি পাওয়া যায়নি।" };
  const { data, error } = await serviceClient().from("slides").delete().eq("id", id).select("image_url").maybeSingle();
  if (error) {
    console.error("[admin] slide delete failed", error);
    return { error: "স্লাইড মুছে ফেলা যায়নি।" };
  }
  if (data) await removeStoredImages([data.image_url]);
  refreshSlides();
  redirect("/admin/home?deleted=1");
}

export async function toggleSlide(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  if (!UUID.test(id)) return;
  const { error } = await serviceClient().from("slides").update({ active: form.get("value") === "true" }).eq("id", id);
  if (error) console.error("[admin] slide toggle failed", error);
  refreshSlides();
}
