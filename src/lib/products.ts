import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { seedCategories, seedProducts, seedSlides, type Category, type Product, type Slide } from "./catalog";
import { fromCategoryRow, fromRow, fromSlideRow, type CategoryRow, type ProductRow, type SlideRow } from "./product-row";
import { serviceClient } from "./supabase/service";

export const PRODUCTS_TAG = "products";
export const CATEGORIES_TAG = "categories";
export const SLIDES_TAG = "slides";

/**
 * Active products for the storefront. Cached until an admin edit (or an order
 * that changes stock) calls updateTag(PRODUCTS_TAG), so shop pages stay static and fast.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");

  if (!process.env.SUPABASE_SECRET_KEY) return seedProducts;
  const { data, error } = await serviceClient()
    .from("products")
    .select("*")
    .eq("active", true)
    .order("sort")
    .order("name_bn");
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data as ProductRow[]).map(fromRow);
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function productsIn(category: string) {
  return (await getProducts()).filter((p) => p.category === category);
}

/** What the browser cart needs to show names, photos, prices and stock. */
export type CartProduct = Pick<Product, "slug" | "nameBn" | "variants" | "image" | "inStock">;

export async function getCartProducts(): Promise<CartProduct[]> {
  return (await getProducts()).map(({ slug, nameBn, variants, image, inStock }) => ({ slug, nameBn, variants, image, inStock }));
}

/** Visible categories in menu order. */
export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  cacheLife("max");

  if (!process.env.SUPABASE_SECRET_KEY) return seedCategories;
  const { data, error } = await serviceClient()
    .from("categories")
    .select("*")
    .eq("active", true)
    .order("sort")
    .order("name_bn");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return (data as CategoryRow[]).map(fromCategoryRow);
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug);
}

/** Visible hero slides in order. */
export async function getSlides(): Promise<Slide[]> {
  "use cache";
  cacheTag(SLIDES_TAG);
  cacheLife("max");

  if (!process.env.SUPABASE_SECRET_KEY) return seedSlides;
  const { data, error } = await serviceClient().from("slides").select("*").eq("active", true).order("sort").order("created_at");
  if (error) throw new Error(`Could not load slides: ${error.message}`);
  return (data as SlideRow[]).map(fromSlideRow);
}
