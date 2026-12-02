"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";

type State = { error?: string; ok?: string };

/**
 * Two-step delete: the first click only asks, the second one deletes.
 * Lives in its own <form>, so it never submits the edit form around it.
 */
export function DeleteButton({
  action,
  fields,
  label,
  warning,
}: {
  action: (prev: State, form: FormData) => Promise<State>;
  fields: Record<string, string>;
  label: string;
  warning: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [asking, setAsking] = useState(false);

  return (
    <section className="rounded-2xl border border-red-200 bg-white p-5">
      <h2 className="font-bold text-red-800">{label}</h2>
      <p className="mt-1 text-sm text-muted">{warning}</p>
      {!asking ? (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
        >
          <Trash2 className="size-4" /> {label}
        </button>
      ) : (
        <form action={formAction} className="mt-3 rounded-xl bg-red-50 p-3">
          {Object.entries(fields).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <p className="text-sm font-semibold text-red-800">নিশ্চিত? এটা আর ফেরত আনা যাবে না।</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-60"
            >
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              হ্যাঁ, মুছে ফেলুন
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setAsking(false)}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold hover:border-gold"
            >
              বাতিল
            </button>
          </div>
        </form>
      )}
      {state.error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
    </section>
  );
}
