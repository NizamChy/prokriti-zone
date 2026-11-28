"use server";

import { BD_PHONE, normalisePhone, type OrderStatus } from "@/lib/orders";
import { serviceClient } from "@/lib/supabase/service";

export type TrackResult = {
  error?: string;
  values?: { order: string; phone: string };
  order?: {
    orderNo: string;
    status: OrderStatus;
    createdAt: string;
    zoneName: string;
    deliveryCharge: number;
    total: number;
    items: { name: string; label: string; qty: number; lineTotal: number }[];
  };
};

export async function trackOrder(_prev: TrackResult, form: FormData): Promise<TrackResult> {
  const rawOrder = String(form.get("order") ?? "");
  const rawPhone = String(form.get("phone") ?? "");
  const values = { order: rawOrder, phone: rawPhone };
  const orderNo = rawOrder.trim().toUpperCase().replace(/\s/g, "");
  const phone = normalisePhone(rawPhone);

  if (!/^PZ\d{6,12}$/.test(orderNo)) return { error: "সঠিক অর্ডার নম্বর দিন (যেমন PZ2611291234)।", values };
  if (!BD_PHONE.test(phone)) return { error: "অর্ডারে দেওয়া মোবাইল নম্বরটি দিন।", values };
  if (!process.env.SUPABASE_SECRET_KEY) return { error: "ট্র্যাকিং এখন চালু নেই। অনুগ্রহ করে কল করুন।", values };

  const { data, error } = await serviceClient()
    .from("orders")
    .select("order_no, status, created_at, zone_name, delivery_charge, total, order_items(product_name, variant_label, qty, line_total)")
    .eq("order_no", orderNo)
    .eq("phone", phone)
    .maybeSingle();

  if (error) {
    console.error("[track] lookup failed", error);
    return { error: "এই মুহূর্তে তথ্য আনা যাচ্ছে না, একটু পরে চেষ্টা করুন।", values };
  }
  // Same message for "no such order" and "wrong phone" so numbers can't be probed.
  if (!data) return { error: "এই অর্ডার নম্বর ও মোবাইল নম্বরে কোনো অর্ডার পাওয়া যায়নি।", values };

  return {
    values,
    order: {
      orderNo: data.order_no,
      status: data.status,
      createdAt: data.created_at,
      zoneName: data.zone_name,
      deliveryCharge: data.delivery_charge,
      total: data.total,
      items: (data.order_items ?? []).map((i) => ({
        name: i.product_name,
        label: i.variant_label,
        qty: i.qty,
        lineTotal: i.line_total,
      })),
    },
  };
}
