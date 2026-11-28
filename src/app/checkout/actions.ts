"use server";

import { redirect } from "next/navigation";
import { effectivePrice, getProduct } from "@/lib/catalog";
import { getZone } from "@/lib/site";

export type CheckoutState = { error?: string; values?: Record<string, string> };

type Item = { slug: string; label: string; qty: number };

const BD_PHONE = /^01[3-9]\d{8}$/;

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").replace(/[\s-]/g, "").replace(/^\+?88/, "");
  const address = String(form.get("address") ?? "").trim();
  const zone = getZone(String(form.get("zone") ?? ""));
  const note = String(form.get("note") ?? "").trim();

  const fail = (error: string): CheckoutState => ({ error, values: { name, phone: String(form.get("phone") ?? ""), address, note } });

  let items: Item[] = [];
  try {
    items = JSON.parse(String(form.get("items") ?? "[]"));
  } catch {
    return fail("কার্টের তথ্য পড়া যায়নি, আবার চেষ্টা করুন।");
  }

  if (name.length < 2) return fail("আপনার নাম লিখুন।");
  if (!BD_PHONE.test(phone)) return fail("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)।");
  if (address.length < 8) return fail("পূর্ণ ঠিকানা লিখুন।");
  if (!zone) return fail("ডেলিভারি এলাকা নির্বাচন করুন।");

  // Re-price every line on the server; never trust prices sent by the browser.
  const lines = items.flatMap((i) => {
    const product = getProduct(i.slug);
    const variant = product?.variants.find((v) => v.label === i.label);
    const qty = Math.floor(Number(i.qty));
    if (!product || !variant || !(qty > 0 && qty <= 50)) return [];
    return [{ name: product.nameBn, label: variant.label, qty, price: effectivePrice(variant) }];
  });
  if (!lines.length) return fail("আপনার কার্ট খালি।");

  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const total = subtotal + zone.charge;
  const orderNo = `PZ${Date.now().toString().slice(-8)}`;

  // TODO (Phase 1): save the order to Supabase `orders` + `order_items`.
  await notifyTelegram(
    [
      `🛒 নতুন অর্ডার ${orderNo}`,
      `নাম: ${name}`,
      `ফোন: ${phone}`,
      `ঠিকানা: ${address}`,
      `এলাকা: ${zone.nameBn} (৳${zone.charge})`,
      ...lines.map((l) => `• ${l.name} ${l.label} × ${l.qty} = ৳${l.price * l.qty}`),
      `মোট: ৳${total} (COD)`,
      note && `নোট: ${note}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  redirect(`/order-success?order=${orderNo}&total=${total}`);
}

async function notifyTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info("[order] Telegram not configured, order:\n" + text);
    return;
  }
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  } catch (err) {
    console.error("[order] Telegram notify failed", err);
  }
}
