"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

/** A submit button that swaps its icon for a spinner and locks itself while its form is sending. */
export function PendingButton({
  icon,
  children,
  className,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} aria-busy={pending} className={`${className ?? ""} disabled:cursor-wait disabled:opacity-70`}>
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
