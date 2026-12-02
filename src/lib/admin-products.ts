import "server-only";
import type { CategoryRow, ProductRow, SlideRow } from "./product-row";
import { serviceClient } from "./supabase/service";

// Uncached reads for /admin: the admin always sees live data, hidden rows included.

export async function listAllProducts(): Promise<ProductRow[]> {
  const { data, error } = await serviceClient().from("products").select("*").order("sort").order("name_bn");
  if (error) throw new Error(error.message);
  return data as ProductRow[];
}

export async function getProductRow(slug: string): Promise<ProductRow | null> {
  const { data, error } = await serviceClient().from("products").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data as ProductRow | null;
}

export async function listAllCategories(): Promise<CategoryRow[]> {
  const { data, error } = await serviceClient().from("categories").select("*").order("sort").order("name_bn");
  if (error) throw new Error(error.message);
  return data as CategoryRow[];
}

export async function getCategoryRow(slug: string): Promise<CategoryRow | null> {
  const { data, error } = await serviceClient().from("categories").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data as CategoryRow | null;
}

export async function listAllSlides(): Promise<SlideRow[]> {
  const { data, error } = await serviceClient().from("slides").select("*").order("sort").order("created_at");
  if (error) throw new Error(error.message);
  return data as SlideRow[];
}

export async function getSlideRow(id: string): Promise<SlideRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await serviceClient().from("slides").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data as SlideRow | null;
}
