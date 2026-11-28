"use server";

import { existsSync } from "node:fs";
import path from "node:path";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { categories, type Variant } from "@/lib/catalog";
import { PRODUCTS_TAG } from "@/lib/products";
import { serviceClient } from "@/lib/supabase/service";

export type ProductFormState = { error?: string; ok?: string };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const BUCKET = "products";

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
    if (!label || label.length > 30) return "প্রতিটি ওজনের নাম দিন (যেমন 250g)।";
    if (out.some((o) => o.label === label)) return `"${label}" দুইবার দেওয়া হয়েছে।`;
    if (!Number.isInteger(price) || price < 1 || price > 1_000_000) return `${label}: দাম সঠিক সংখ্যা দিন।`;
    if (sale !== undefined && (!Number.isInteger(sale) || sale < 1 || sale >= price))
      return `${label}: ছাড়ের দাম আসল দামের চেয়ে কম হতে হবে।`;
    out.push(sale === undefined ? { label, price } : { label, price, salePrice: sale });
  }
  return out;
}

async function uploadImage(slug: string, file: File): Promise<string | { error: string }> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "ছবি JPG, PNG বা WEBP হতে হবে।" };
  if (file.size > 5 * 1024 * 1024) return { error: "ছবি ৫ MB এর কম হতে হবে।" };
  const path = `${slug}-${Date.now()}.${ext}`;
  const storage = serviceClient().storage.from(BUCKET);
  const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) {
    console.error("[admin] image upload failed", error);
    return { error: "ছবি আপলোড করা যায়নি।" };
  }
  return storage.getPublicUrl(path).data.publicUrl;
}

/** Deletes a previously uploaded photo (only files in our bucket, never the bundled /images ones). */
async function removeStoredImage(url: string | null) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  if (!url?.includes(marker)) return;
  await serviceClient().storage.from(BUCKET).remove([url.split(marker)[1]]);
}

function refresh() {
  updateTag(PRODUCTS_TAG);
  revalidatePath("/admin/products");
}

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
  if (!categories.some((c) => c.slug === category)) return { error: "ক্যাটাগরি নির্বাচন করুন।" };
  if (short.length > 300) return { error: "ছোট বিবরণ ৩০০ অক্ষরের মধ্যে রাখুন।" };
  if (usage.length > 2000) return { error: "ব্যবহারবিধি ২০০০ অক্ষরের মধ্যে রাখুন।" };
  if (benefits.length > 8) return { error: "সর্বোচ্চ ৮টি উপকারিতা লিখুন।" };
  const variants = parseVariants(String(form.get("variants") ?? ""));
  if (typeof variants === "string") return { error: variants };

  const db = serviceClient();
  let previousImage: string | null = null;
  if (!isNew) {
    const { data } = await db.from("products").select("image_url").eq("slug", slug).maybeSingle();
    if (!data) return { error: "পণ্যটি পাওয়া যায়নি।" };
    previousImage = data.image_url;
  }

  let imageUrl: string | null | undefined; // undefined = leave unchanged
  const file = form.get("image");
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadImage(slug, file);
    if (typeof uploaded !== "string") return uploaded;
    imageUrl = uploaded;
  } else if (flag("remove_image") && existsSync(path.join(process.cwd(), "public", "images", "products", `${slug}.jpg`))) {
    imageUrl = null;
  } else if (isNew) {
    return { error: "পণ্যের একটি ছবি দিন।" };
  }

  const row = {
    name_bn: nameBn,
    name_en: nameEn,
    category,
    short,
    usage,
    benefits,
    variants,
    sort,
    active: flag("active"),
    in_stock: flag("in_stock"),
    best_seller: flag("best_seller"),
    is_new: flag("is_new"),
    ...(imageUrl !== undefined && { image_url: imageUrl }),
  };

  if (isNew) {
    const { error } = await db.from("products").insert({ slug, ...row });
    if (error) {
      if (imageUrl) await removeStoredImage(imageUrl);
      if (error.code === "23505") return { error: `"${slug}" লিংকে আগে থেকেই একটি পণ্য আছে। অন্য লিংক দিন।` };
      console.error("[admin] product insert failed", error);
      return { error: "পণ্য সেভ করা যায়নি।" };
    }
    refresh();
    redirect(`/admin/products/${slug}?created=1`);
  }

  const { error } = await db.from("products").update(row).eq("slug", slug);
  if (error) {
    if (imageUrl) await removeStoredImage(imageUrl);
    console.error("[admin] product update failed", error);
    return { error: "পণ্য সেভ করা যায়নি।" };
  }
  if (imageUrl !== undefined) await removeStoredImage(previousImage);
  refresh();
  return { ok: "সেভ হয়েছে। সাইটে সাথে সাথে দেখা যাবে।" };
}

/** Quick on/off switches from the product list. */
export async function toggleProduct(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  const field = String(form.get("field") ?? "");
  const value = form.get("value") === "true";
  if (!SLUG.test(slug) || (field !== "active" && field !== "in_stock")) return;
  const { error } = await serviceClient().from("products").update({ [field]: value }).eq("slug", slug);
  if (error) console.error("[admin] toggle failed", error);
  refresh();
}
