import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { seedProducts, type Product } from "./catalog";
import { fromRow, type ProductRow } from "./product-row";
import { serviceClient } from "./supabase/service";

export const PRODUCTS_TAG = "products";

/**
 * Active products for the storefront. Cached until an admin edit calls
 * updateTag(PRODUCTS_TAG), so shop pages stay static and fast.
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

/** What the browser cart needs to show names, photos and prices. */
export type CartProduct = Pick<Product, "slug" | "nameBn" | "variants" | "image" | "inStock">;

export async function getCartProducts(): Promise<CartProduct[]> {
  return (await getProducts()).map(({ slug, nameBn, variants, image, inStock }) => ({ slug, nameBn, variants, image, inStock }));
}
