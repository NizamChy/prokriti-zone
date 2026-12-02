"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { taka, toBn } from "@/lib/catalog";
import { deliveryZones } from "@/lib/site";
import { placeOrder, type CheckoutState } from "./actions";

const input = "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";

export function CheckoutForm() {
  const { lines, subtotal, ready } = useCart();
  const [zoneId, setZoneId] = useState(deliveryZones[0].id);
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const zone = deliveryZones.find((z) => z.id === zoneId)!;

  if (!ready) return <p className="mt-10 text-muted">লোড হচ্ছে…</p>;
  if (!lines.length) {
    return (
      <div className="mt-10 rounded-lg border border-line bg-white p-10 text-center">
        <p>আপনার কার্ট খালি।</p>
        <Link href="/shop" className="btn btn-gold mt-4">পণ্য দেখুন</Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
      <input type="hidden" name="items" value={JSON.stringify(lines.map(({ slug, label, qty }) => ({ slug, label, qty })))} />
      {/* Zone travels in a hidden input: a form reset after a failed submit would
          otherwise send the radio's default instead of the zone shown on screen. */}
      <input type="hidden" name="zone" value={zoneId} />
      <div className="space-y-4 rounded-lg border border-line bg-white p-6">
        <label className="block">
          <span className="mb-1 block font-semibold">আপনার নাম *</span>
          <input name="name" defaultValue={state.values?.name} required className={input} placeholder="পূর্ণ নাম" />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">মোবাইল নম্বর *</span>
          <input name="phone" defaultValue={state.values?.phone} required inputMode="tel" className={input} placeholder="01XXXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">পূর্ণ ঠিকানা *</span>
          <textarea name="address" defaultValue={state.values?.address} required rows={3} className={input} placeholder="বাসা/রোড, এলাকা, থানা, জেলা" />
        </label>
        <fieldset>
          <legend className="mb-2 font-semibold">ডেলিভারি এলাকা *</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {deliveryZones.map((z) => (
              <label
                key={z.id}
                className={`cursor-pointer rounded-xl border-2 p-3 text-sm ${
                  z.id === zoneId ? "border-gold bg-gold-50" : "border-gold-light"
                }`}
              >
                <input
                  type="radio"
                  name="zone-choice"
                  value={z.id}
                  checked={z.id === zoneId}
                  onChange={() => setZoneId(z.id)}
                  className="sr-only"
                />
                <span className="block font-semibold">{z.nameBn}</span>
                <span className="text-gold-dark">{taka(z.charge)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-1 block font-semibold">নোট (ঐচ্ছিক)</span>
          <input name="note" defaultValue={state.values?.note} className={input} placeholder="বিশেষ কোনো নির্দেশনা" />
        </label>
      </div>

      <aside className="h-fit rounded-lg border border-line bg-white p-6">
        <h2 className="text-lg font-bold text-ink">অর্ডার সারাংশ</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.slug + l.label} className="flex justify-between gap-3">
              <span>{l.nameBn} ({l.label}) × {toBn(l.qty)}</span>
              <span className="font-semibold">{taka(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-gold-light pt-4 text-sm">
          <p className="flex justify-between"><span>সাবটোটাল</span><span>{taka(subtotal)}</span></p>
          <p className="flex justify-between"><span>ডেলিভারি চার্জ</span><span>{taka(zone.charge)}</span></p>
          <p className="flex justify-between pt-2 text-lg font-bold">
            <span>সর্বমোট</span><span className="text-gold-dark">{taka(subtotal + zone.charge)}</span>
          </p>
        </div>
        <p className="mt-4 rounded-xl bg-gold-50 p-3 text-sm">পেমেন্ট: <b>ক্যাশ অন ডেলিভারি</b></p>
        {state.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
        <button disabled={pending} className="btn btn-gold mt-5 w-full text-lg disabled:opacity-60">
          {pending ? "অর্ডার হচ্ছে…" : "অর্ডার কনফার্ম করুন"}
        </button>
      </aside>
    </form>
  );
}
