/** An on/off switch that posts straight to a server action (works without JavaScript). */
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
  return (
    <form action={action}>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="value" value={String(!on)} />
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        title={label}
        className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-gold-gradient" : "bg-zinc-300"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </button>
    </form>
  );
}
