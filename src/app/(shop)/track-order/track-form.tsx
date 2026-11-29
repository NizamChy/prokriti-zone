"use client";

import { useActionState } from "react";
import { Check, CircleX, LoaderCircle, PackageCheck, PhoneCall, Search, Truck } from "lucide-react";
import { formatDate, statusLabel, type OrderStatus } from "@/lib/orders";
import { taka, toBn } from "@/lib/catalog";
import { trackOrder, type TrackResult } from "./actions";

const steps: { status: OrderStatus; icon: typeof Check; hint: string }[] = [
  { status: "pending", icon: Check, hint: "অর্ডার পেয়েছি" },
  { status: "confirmed", icon: PhoneCall, hint: "কল করে কনফার্ম" },
  { status: "shipped", icon: Truck, hint: "কুরিয়ারে আছে" },
  { status: "delivered", icon: PackageCheck, hint: "পৌঁছে গেছে" },
];

const input =
  "w-full rounded-xl border-2 border-gold-light bg-white px-4 py-3 outline-none transition-colors focus:border-gold";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackResult, FormData>(trackOrder, {});
  const order = state.order;
  const reached = order ? steps.findIndex((s) => s.status === order.status) : -1;

  return (
    <>
      <form action={action} className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-6 shadow-soft">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">অর্ডার নম্বর</span>
          <input name="order" required defaultValue={state.values?.order} placeholder="PZ2611291234" autoComplete="off" className={`${input} font-en uppercase`} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">মোবাইল নম্বর</span>
          <input name="phone" required type="tel" inputMode="tel" defaultValue={state.values?.phone} placeholder="01XXXXXXXXX" autoComplete="tel" className={`${input} font-en`} />
        </label>
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </p>
        )}
        <button disabled={pending} className="btn btn-gold w-full">
          {pending ? <LoaderCircle className="size-5 animate-spin" /> : <Search className="size-5" />}
          অর্ডার খুঁজুন
        </button>
      </form>

      {order && (
        <section aria-live="polite" className="animate-rise mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold">
              অর্ডার <span className="font-en">{order.orderNo}</span>
            </h2>
            <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
          </div>

          {order.status === "cancelled" ? (
            <p className="mt-5 flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-3 font-semibold text-zinc-700">
              <CircleX className="size-5" /> এই অর্ডারটি বাতিল হয়েছে।
            </p>
          ) : (
            <ol className="mt-6 grid grid-cols-4 gap-2">
              {steps.map((s, i) => {
                const done = i <= reached;
                const Icon = s.icon;
                return (
                  <li key={s.status} className="relative flex flex-col items-center text-center">
                    {i > 0 && (
                      <span
                        aria-hidden
                        className={`absolute top-5 right-1/2 h-0.5 w-full -translate-y-1/2 ${i <= reached ? "bg-gold-gradient" : "bg-line"}`}
                      />
                    )}
                    <span
                      className={`relative z-10 grid size-10 place-items-center rounded-full border-2 transition-colors ${
                        done ? "border-gold bg-gold-gradient text-white" : "border-line bg-white text-muted"
                      }`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className={`mt-2 text-xs font-semibold sm:text-sm ${done ? "text-ink" : "text-muted"}`}>
                      {statusLabel[s.status]}
                    </span>
                    <span className="hidden text-xs text-muted sm:block">{s.hint}</span>
                  </li>
                );
              })}
            </ol>
          )}

          <ul className="mt-6 divide-y divide-line border-y border-line text-sm">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between gap-4 py-2.5">
                <span>
                  {it.name} <span className="text-muted">({it.label}) × {toBn(it.qty)}</span>
                </span>
                <span className="font-en shrink-0">{taka(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">ডেলিভারি ({order.zoneName})</dt>
              <dd className="font-en">{taka(order.deliveryCharge)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>মোট (ক্যাশ অন ডেলিভারি)</dt>
              <dd className="font-en text-gold-dark">{taka(order.total)}</dd>
            </div>
          </dl>
        </section>
      )}
    </>
  );
}
