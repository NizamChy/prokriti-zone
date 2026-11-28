"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";

export function QuickAdd({ slug, label }: { slug: string; label: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      onClick={() => {
        add(slug, label);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className="w-full rounded-full bg-gold py-2 text-sm font-semibold text-white transition hover:bg-gold-dark"
    >
      {added ? "✓ কার্টে যোগ হয়েছে" : "কার্টে যোগ করুন"}
    </button>
  );
}
