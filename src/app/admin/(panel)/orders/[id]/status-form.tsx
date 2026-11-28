"use client";

import { useActionState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { ORDER_STATUSES, statusLabel, type OrderStatus } from "@/lib/orders";
import { updateOrder, type FormState } from "../../../actions";

export function StatusForm({ id, status, adminNote }: { id: string; status: OrderStatus; adminNote: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateOrder, {});
  return (
    <form action={action} className="rounded-2xl border border-line bg-white p-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="font-bold">স্ট্যাটাস আপডেট</h2>
      <fieldset className="mt-3 space-y-2">
        <legend className="sr-only">স্ট্যাটাস</legend>
        {ORDER_STATUSES.map((s) => (
          <label
            key={s}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 transition-colors has-checked:border-gold has-checked:bg-gold-50"
          >
            <input type="radio" name="status" value={s} defaultChecked={s === status} className="accent-gold" />
            <span className="font-semibold">{statusLabel[s]}</span>
          </label>
        ))}
      </fieldset>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-semibold">অভ্যন্তরীণ নোট</span>
        <textarea
          name="admin_note"
          rows={3}
          defaultValue={adminNote}
          maxLength={1000}
          placeholder="যেমন: কুরিয়ার ট্র্যাকিং নম্বর, কল করে যা জানা গেল"
          className="w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
      </label>
      {state.error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn btn-gold mt-4 w-full">
        {pending ? <LoaderCircle className="size-5 animate-spin" /> : null}
        সেভ করুন
      </button>
      {state.ok && !pending && (
        <p role="status" className="animate-rise mt-3 flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-700">
          <CircleCheck className="size-4" /> {state.ok}
        </p>
      )}
    </form>
  );
}
