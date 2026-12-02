import type { Category, Product, Slide, Variant } from "./catalog";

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
  gallery: string[];
  best_seller: boolean;
  is_new: boolean;
  in_stock: boolean;
  active: boolean;
  deal: boolean;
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
  gallery: r.gallery ?? [],
  deal: r.deal,
});

/** A row of public.categories. */
export type CategoryRow = {
  slug: string;
  name_bn: string;
  name_en: string;
  blurb: string;
  image_url: string | null;
  cover: string | null;
  sort: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export const fromCategoryRow = (r: CategoryRow): Category => ({
  slug: r.slug,
  nameBn: r.name_bn,
  nameEn: r.name_en,
  blurb: r.blurb,
  image: r.image_url ?? undefined,
  cover: r.cover ?? undefined,
});

/** A row of public.slides. */
export type SlideRow = {
  id: string;
  image_url: string;
  title: string;
  text: string;
  cta_label: string;
  cta_href: string;
  sort: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export const fromSlideRow = (r: SlideRow): Slide => ({
  id: r.id,
  image: r.image_url,
  title: r.title,
  text: r.text,
  ctaLabel: r.cta_label,
  ctaHref: r.cta_href,
});
