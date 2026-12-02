"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { effectivePrice, isCounted, isInStock, toBn, variantAvailable } from "@/lib/catalog";
import { getProducts, PRODUCTS_TAG } from "@/lib/products";
import { getZone } from "@/lib/site";
import { BD_PHONE, normalisePhone } from "@/lib/orders";
import { serviceClient } from "@/lib/supabase/service";

export type CheckoutState = { error?: string; values?: Record<string, string> };

type Item = { slug: string; label: string; qty: number };

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const name = String(form.get("name") ?? "").trim();
  const phone = normalisePhone(String(form.get("phone") ?? ""));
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
  const catalog = await getProducts();
  let short = "";
  let counted = false;
  const lines = items.flatMap((i) => {
    const product = catalog.find((p) => p.slug === i.slug);
    const variant = product?.variants.find((v) => v.label === i.label);
    const qty = Math.floor(Number(i.qty));
    if (!product || !variant || !isInStock(product) || !variantAvailable(variant) || !(qty > 0 && qty <= 50)) return [];
    if (isCounted(variant)) {
      counted = true;
      if (qty > variant.stock) short ||= `${product.nameBn} (${variant.label}) মাত্র ${toBn(variant.stock)}টি স্টকে আছে। কার্টে পরিমাণ কমিয়ে আবার চেষ্টা করুন।`;
    }
    return [{ slug: product.slug, name: product.nameBn, label: variant.label, qty, price: effectivePrice(variant) }];
  });
  if (short) return fail(short);
  if (!lines.length) return fail("আপনার কার্ট খালি।");

  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const total = subtotal + zone.charge;
  if (note.length > 500) return fail("নোট ৫০০ অক্ষরের মধ্যে লিখুন।");

  const order = {
    customer_name: name,
    phone,
    address,
    zone_id: zone.id,
    zone_name: zone.nameBn,
    delivery_charge: zone.charge,
    subtotal,
    total,
    note,
  };
  const orderItems = lines.map((l) => ({
    product_slug: l.slug,
    product_name: l.name,
    variant_label: l.label,
    unit_price: l.price,
    qty: l.qty,
    line_total: l.price * l.qty,
  }));

  let orderNo = "";
  if (process.env.SUPABASE_SECRET_KEY) {
    const db = serviceClient();
    for (let attempt = 0; attempt < 4 && !orderNo; attempt++) {
      const candidate = newOrderNo();
      const { error } = await db.rpc("place_order", { p_order: { ...order, order_no: candidate }, p_items: orderItems });
      if (!error) orderNo = candidate;
      else if (error.message.startsWith("out_of_stock:")) {
        // Someone else bought the last packets between page load and now.
        const [, slug, label] = error.message.split(":");
        const soldOut = catalog.find((p) => p.slug === slug)?.nameBn ?? "একটি পণ্য";
        updateTag(PRODUCTS_TAG);
        return fail(`দুঃখিত, ${soldOut} (${label}) এইমাত্র স্টক শেষ হয়ে গেছে। কার্ট থেকে সরিয়ে আবার চেষ্টা করুন।`);
      } else if (error.code !== "23505") {
        console.error("[order] save failed", error);
        return fail("অর্ডার সেভ করা যায়নি। একটু পরে আবার চেষ্টা করুন বা আমাদের কল করুন।");
      }
    }
    if (!orderNo) return fail("অর্ডার সেভ করা যায়নি। আবার চেষ্টা করুন।");
    // Stock counts changed: refresh the cached shop pages.
    if (counted) updateTag(PRODUCTS_TAG);
  } else {
    orderNo = newOrderNo();
    console.warn("[order] Supabase not configured; order was not saved");
  }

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

/** PZ + yymmdd (Dhaka) + 4 random digits, e.g. PZ2611294821. */
function newOrderNo() {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "2-digit", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .replace(/-/g, "");
  const rand = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return `PZ${ymd}${rand}`;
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
