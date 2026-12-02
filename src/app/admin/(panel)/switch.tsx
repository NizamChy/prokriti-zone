"use client";

import { useOptimistic } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

/** An on/off switch that posts to a server action. It flips at once and shows a spinner until saved. */
export function Switch({
  action,
  fields,
  on,
  label,
}: {
  action: (form: FormData) => Promise<void>;
  fields: Record<string, string>;
  on: boolean;
  label: string;
}) {
  const [shown, setShown] = useOptimistic(on);

  return (
    <form
      action={async (form) => {
        setShown(!on);
        await action(form);
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="value" value={String(!on)} />
      <Knob on={shown} label={label} />
    </form>
  );
}

function Knob({ on, label }: { on: boolean; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      aria-busy={pending}
      title={label}
      disabled={pending}
      className={`relative h-6 w-11 rounded-full transition-colors duration-300 disabled:cursor-wait ${
        on ? "bg-gold-gradient" : "bg-zinc-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 grid size-5 place-items-center rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] ${
          on ? "translate-x-5" : ""
        }`}
      >
        {pending && <LoaderCircle className="size-3.5 animate-spin text-gold-dark" />}
      </span>
    </button>
  );
}
