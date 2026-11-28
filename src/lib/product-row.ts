import type { Product, Variant } from "./catalog";

/** A row of public.products as stored in Supabase. */
export type ProductRow = {
  slug: string;
  name_bn: string;
  name_en: string;
  category: string;
  short: string;
  benefits: string[];
  usage: string;
  variants: Variant[];
  image_url: string | null;
  best_seller: boolean;
  is_new: boolean;
  in_stock: boolean;
  active: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
};

export const fromRow = (r: ProductRow): Product => ({
  slug: r.slug,
  nameBn: r.name_bn,
  nameEn: r.name_en,
  category: r.category,
  short: r.short,
  benefits: r.benefits,
  usage: r.usage,
  variants: r.variants,
  bestSeller: r.best_seller,
  isNew: r.is_new,
  inStock: r.in_stock,
  image: r.image_url ?? undefined,
});
