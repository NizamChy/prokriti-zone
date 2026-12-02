"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminEmail, requireAdmin } from "@/lib/admin-auth";
import { isOrderStatus } from "@/lib/orders";
import { PRODUCTS_TAG } from "@/lib/products";
import { supabaseConfigured } from "@/lib/supabase/env";
import { sessionClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";

export type FormState = { error?: string; ok?: string; email?: string };

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!supabaseConfigured) return { error: "Supabase এখনো সেটআপ হয়নি (.env.local দেখুন)।", email };
  if (!email || !password) return { error: "ইমেইল ও পাসওয়ার্ড দিন।", email };

  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "ইমেইল বা পাসওয়ার্ড ভুল।", email };
  if (!isAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    return { error: "এই অ্যাকাউন্টের অ্যাডমিন অ্যাক্সেস নেই।", email };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await sessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateOrder(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = form.get("status");
  const adminNote = String(form.get("admin_note") ?? "").trim().slice(0, 1000);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "অর্ডার পাওয়া যায়নি।" };
  if (!isOrderStatus(status)) return { error: "স্ট্যাটাস সঠিক নয়।" };

  // The RPC also puts stock back when an order is cancelled (and takes it out again if reopened).
  const { data: stockChanged, error } = await serviceClient().rpc("set_order_status", {
    p_id: id,
    p_status: status,
    p_note: adminNote,
  });
  if (error) {
    console.error("[admin] update failed", error);
    return { error: "সেভ করা যায়নি, আবার চেষ্টা করুন।" };
  }
  if (stockChanged) updateTag(PRODUCTS_TAG);
  revalidatePath("/admin", "layout");
  return { ok: stockChanged ? "সেভ হয়েছে, স্টকও আপডেট হয়েছে" : "সেভ হয়েছে" };
}
