"use client";

import { useActionState } from "react";
import { LoaderCircle, LogIn } from "lucide-react";
import { signIn, type FormState } from "../actions";

const input =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 font-en outline-none transition-colors focus:border-gold";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-6 space-y-4 rounded-2xl border border-line bg-white p-6 shadow-soft">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">ইমেইল</span>
        <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">পাসওয়ার্ড</span>
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="btn btn-gold w-full">
        {pending ? <LoaderCircle className="size-5 animate-spin" /> : <LogIn className="size-5" />}
        লগইন
      </button>
    </form>
  );
}
