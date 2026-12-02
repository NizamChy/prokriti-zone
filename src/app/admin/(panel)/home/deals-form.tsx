"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { toBn } from "@/lib/catalog";
import { saveDeals, type ProductFormState } from "../../product-actions";

export type DealOption = { slug: string; name: string; image: string; discount: number; soldOut: boolean; deal: boolean };

/** Checkbox list of products, grouped by category; the checked ones become "আজকের অফার". */
export function DealsForm({ groups }: { groups: { name: string; products: DealOption[] }[] }) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(saveDeals, {});
  const [picked, setPicked] = useState(() => new Set(groups.flatMap((g) => g.products.filter((p) => p.deal).map((p) => p.slug))));

  const toggle = (slug: string) =>
    setPicked((s) => {
      const next = new Set(s);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData();
    for (const slug of picked) fd.append("deal", slug);
    startTransition(() => formAction(fd));
  }

  return (
    <form onSubmit={submit}>
      <div className="max-h-[28rem] space-y-5 overflow-y-auto pr-1">
        {groups.map((g) => (
          <fieldset key={g.name}>
            <legend className="mb-2 text-xs font-semibold text-muted">{g.name}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {g.products.map((p) => (
                <label
                  key={p.slug}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2 transition-colors ${
                    picked.has(p.slug) ? "border-gold bg-gold-50" : "border-line hover:border-gold"
                  }`}
                >
                  <input type="checkbox" checked={picked.has(p.slug)} onChange={() => toggle(p.slug)} className="size-4 shrink-0 accent-gold" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted">
                      {p.discount > 0 ? `${toBn(p.discount)}% ছাড়` : "ছাড় নেই"}
                      {p.soldOut && <span className="text-red-700"> · স্টক শেষ (দেখাবে না)</span>}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button disabled={pending} className="btn btn-gold">
          {pending && <LoaderCircle className="size-5 animate-spin" />}
          অফার সেভ করুন
        </button>
        <span className="text-sm text-muted">{toBn(picked.size)}টি বাছাই করা</span>
        {picked.size > 0 && (
          <button type="button" onClick={() => setPicked(new Set())} className="text-sm font-semibold text-muted underline hover:text-ink">
            সব বাদ দিন
          </button>
        )}
      </div>
      {state.error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
      )}
      {state.ok && !pending && (
        <p role="status" className="animate-rise mt-3 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
          <CircleCheck className="size-4" /> {state.ok}
        </p>
      )}
    </form>
  );
}
