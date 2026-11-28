import "server-only";
import type { ProductRow } from "./product-row";
import { serviceClient } from "./supabase/service";

/** Every product, including hidden ones. Uncached: admin always sees live data. */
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
