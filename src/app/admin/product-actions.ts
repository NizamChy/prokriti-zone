"use server";

import { existsSync } from "node:fs";
import path from "node:path";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { formFiles, removeStoredImages, uploadImage } from "@/lib/admin-storage";
import { toBn, type Variant } from "@/lib/catalog";
import { PRODUCTS_TAG } from "@/lib/products";
import { serviceClient } from "@/lib/supabase/service";

/** saved: what the product looks like after a successful edit, so the form can drop its pending uploads. */
export type ProductFormState = { error?: string; ok?: string; saved?: { image_url: string | null; gallery: string[] } };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_GALLERY = 5;

function parseVariants(raw: string): Variant[] | string {
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    return "ওজন/দামের তথ্য পড়া যায়নি।";
  }
  if (!Array.isArray(list) || list.length < 1) return "অন্তত একটি ওজন ও দাম দিন।";
  if (list.length > 10) return "সর্বোচ্চ ১০টি ওজন রাখা যাবে।";
  const out: Variant[] = [];
  for (const v of list as Record<string, unknown>[]) {
    const label = String(v.label ?? "").trim();
    const price = Number(v.price);
    const sale = v.salePrice === "" || v.salePrice == null ? undefined : Number(v.salePrice);
    const stock = v.stock === "" || v.stock == null ? undefined : Number(v.stock);
    if (!label || label.length > 30) return "প্রতিটি ওজনের নাম দিন (যেমন 250g)।";
    if (out.some((o) => o.label === label)) return `"${label}" দুইবার দেওয়া হয়েছে।`;
    if (!Number.isInteger(price) || price < 1 || price > 1_000_000) return `${label}: দাম সঠিক সংখ্যা দিন।`;
    if (sale !== undefined && (!Number.isInteger(sale) || sale < 1 || sale >= price))
      return `${label}: ছাড়ের দাম আসল দামের চেয়ে কম হতে হবে।`;
    if (stock !== undefined && (!Number.isInteger(stock) || stock < 0 || stock > 100_000))
      return `${label}: স্টক ০ বা তার বেশি পূর্ণ সংখ্যা দিন, হিসাব না রাখলে খালি রাখুন।`;
    out.push({ label, price, ...(sale !== undefined && { salePrice: sale }), ...(stock !== undefined && { stock }) });
  }
  return out;
}

function refresh() {
  updateTag(PRODUCTS_TAG);
  revalidatePath("/admin/products");
  revalidatePath("/admin/home");
}

const hasBundledImage = (slug: string) => existsSync(path.join(process.cwd(), "public", "images", "products", `${slug}.jpg`));

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const original = String(form.get("original_slug") ?? "");
  const isNew = !original;
  const slug = isNew ? String(form.get("slug") ?? "").trim().toLowerCase() : original;
  const nameBn = String(form.get("name_bn") ?? "").trim();
  const nameEn = String(form.get("name_en") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const short = String(form.get("short") ?? "").trim();
  const usage = String(form.get("usage") ?? "").trim();
  const benefits = String(form.get("benefits") ?? "")
    .split(/\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const sort = Math.trunc(Number(form.get("sort") ?? 0)) || 0;
  const flag = (k: string) => form.get(k) === "on";

  if (!SLUG.test(slug) || slug.length > 80) return { error: "লিংক (slug) শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও - দিয়ে লিখুন।" };
  if (nameBn.length < 2 || nameBn.length > 120) return { error: "বাংলা নাম দিন।" };
  if (nameEn.length > 120) return { error: "ইংরেজি নাম ১২০ অক্ষরের মধ্যে রাখুন।" };
  if (short.length > 300) return { error: "ছোট বিবরণ ৩০০ অক্ষরের মধ্যে রাখুন।" };
  if (usage.length > 2000) return { error: "ব্যবহারবিধি ২০০০ অক্ষরের মধ্যে রাখুন।" };
  if (benefits.length > 8) return { error: "সর্বোচ্চ ৮টি উপকারিতা লিখুন।" };
  const variants = parseVariants(String(form.get("variants") ?? ""));
  if (typeof variants === "string") return { error: variants };

  const db = serviceClient();
  const { data: cat } = await db.from("categories").select("slug").eq("slug", category).maybeSingle();
  if (!cat) return { error: "ক্যাটাগরি নির্বাচন করুন।" };

  let previous: { image_url: string | null; gallery: string[] } = { image_url: null, gallery: [] };
  if (!isNew) {
    const { data } = await db.from("products").select("image_url, gallery").eq("slug", slug).maybeSingle();
    if (!data) return { error: "পণ্যটি পাওয়া যায়নি।" };
    previous = data;
  }

  // Extra photos: the ones the admin kept (only URLs this product already had) plus new uploads.
  let keep: string[] = [];
  try {
    const raw = JSON.parse(String(form.get("gallery_keep") ?? "[]"));
    if (Array.isArray(raw)) keep = raw.filter((u): u is string => typeof u === "string" && previous.gallery.includes(u));
  } catch {
    // treated as "keep none"
  }
  const newGallery = formFiles(form, "gallery_new");
  if (keep.length + newGallery.length > MAX_GALLERY) return { error: `আরও ছবি সর্বোচ্চ ${toBn(MAX_GALLERY)}টি রাখা যাবে।` };

  const uploaded: string[] = [];
  const fail = async (error: string): Promise<ProductFormState> => {
    await removeStoredImages(uploaded);
    return { error };
  };

  let imageUrl: string | null | undefined; // undefined = leave unchanged
  const file = form.get("image");
  if (file instanceof File && file.size > 0) {
    const res = await uploadImage(slug, file);
    if (typeof res !== "string") return res;
    imageUrl = res;
    uploaded.push(res);
  } else if (flag("remove_image") && hasBundledImage(slug)) {
    imageUrl = null;
  } else if (isNew && !hasBundledImage(slug)) {
    return { error: "পণ্যের একটি ছবি দিন।" };
  }

  for (const g of newGallery) {
    const res = await uploadImage(slug, g);
    if (typeof res !== "string") return fail(res.error);
    uploaded.push(res);
  }
  const gallery = [...keep, ...uploaded.filter((u) => u !== imageUrl)];

  const row = {
    name_bn: nameBn,
    name_en: nameEn,
    category,
    short,
    usage,
    benefits,
    variants,
    gallery,
    sort,
    active: flag("active"),
    in_stock: flag("in_stock"),
    best_seller: flag("best_seller"),
    is_new: flag("is_new"),
    deal: flag("deal"),
    ...(imageUrl !== undefined && { image_url: imageUrl }),
  };

  if (isNew) {
    const { error } = await db.from("products").insert({ slug, ...row });
    if (error) {
      if (error.code === "23505") return fail(`"${slug}" লিংকে আগে থেকেই একটি পণ্য আছে। অন্য লিংক দিন।`);
      console.error("[admin] product insert failed", error);
      return fail("পণ্য সেভ করা যায়নি।");
    }
    refresh();
    redirect(`/admin/products/${slug}?created=1`);
  }

  const { error } = await db.from("products").update(row).eq("slug", slug);
  if (error) {
    console.error("[admin] product update failed", error);
    return fail("পণ্য সেভ করা যায়নি।");
  }
  await removeStoredImages([
    ...(imageUrl !== undefined ? [previous.image_url] : []),
    ...previous.gallery.filter((u) => !keep.includes(u)),
  ]);
  refresh();
  return {
    ok: "সেভ হয়েছে। সাইটে সাথে সাথে দেখা যাবে।",
    saved: { image_url: imageUrl !== undefined ? imageUrl : previous.image_url, gallery },
  };
}

/** Quick on/off switches from the product list. */
export async function toggleProduct(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  const field = String(form.get("field") ?? "");
  const value = form.get("value") === "true";
  if (!SLUG.test(slug) || !["active", "in_stock", "deal"].includes(field)) return;
  const { error } = await serviceClient().from("products").update({ [field]: value }).eq("slug", slug);
  if (error) console.error("[admin] toggle failed", error);
  refresh();
}

/** Deletes a product for good, with its uploaded photos. Past orders keep their own copy of the name and price. */
export async function deleteProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  if (!SLUG.test(slug)) return { error: "পণ্যটি পাওয়া যায়নি।" };
  const db = serviceClient();
  const { data, error } = await db.from("products").delete().eq("slug", slug).select("name_bn, image_url, gallery").maybeSingle();
  if (error) {
    console.error("[admin] product delete failed", error);
    return { error: "পণ্য মুছে ফেলা যায়নি।" };
  }
  if (!data) return { error: "পণ্যটি আগেই মুছে ফেলা হয়েছে।" };
  await removeStoredImages([data.image_url, ...(data.gallery ?? [])]);
  refresh();
  redirect(`/admin/products?deleted=${encodeURIComponent(data.name_bn)}`);
}

/** Saves the "আজকের অফার" picks from /admin/home: exactly the checked products get deal = true. */
export async function saveDeals(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const picked = form
    .getAll("deal")
    .map(String)
    .filter((s) => SLUG.test(s));
  const db = serviceClient();
  const off = await db.from("products").update({ deal: false }).eq("deal", true);
  const on = picked.length ? await db.from("products").update({ deal: true }).in("slug", picked) : { error: null };
  if (off.error || on.error) {
    console.error("[admin] deals save failed", off.error ?? on.error);
    return { error: "অফারের পণ্য সেভ করা যায়নি।" };
  }
  refresh();
  return {
    ok: picked.length
      ? "সেভ হয়েছে। আজকের অফারে শুধু বাছাই করা পণ্যগুলো দেখাবে।"
      : "সেভ হয়েছে। কোনো পণ্য বাছাই করা নেই, তাই সবচেয়ে বেশি ছাড়ের পণ্যগুলো নিজে থেকে দেখাবে।",
  };
}
