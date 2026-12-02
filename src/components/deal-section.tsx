"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog";
import { DealCountdown } from "./countdown";
import { ProductCard } from "./product-card";

/** Day number in Bangladesh time, so the deal list rotates at Dhaka midnight. */
const dhakaDay = () => Math.floor((Date.now() + 6 * 3600_000) / 86400_000);

function pick(candidates: Product[], day: number, count: number) {
  const start = (day * count) % candidates.length;
  return Array.from({ length: count }, (_, i) => candidates[(start + i) % candidates.length]);
}

export function DealSection({ candidates }: { candidates: Product[] }) {
  // The page is prerendered, so the day-based pick happens after mount.
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- needs the browser clock
    setDay(dhakaDay());
  }, []);

  // Never repeat a product when there are fewer than four picks.
  const deals = pick(candidates, day ?? 0, Math.min(4, candidates.length));

  return (
    <section className="container-pz mt-20" aria-labelledby="deal-title">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <h2 id="deal-title" className="section-title">আজকের অফার</h2>
          <p className="mt-3 text-muted">
            প্রতিদিন রাত ১২টায় অফারের পণ্য বদলায়। আজকের তালিকা শেষ হতে বাকি:
          </p>
        </div>
        <DealCountdown />
      </div>
      <div className={`mt-8 grid grid-cols-2 gap-3 transition-opacity duration-500 sm:gap-5 lg:grid-cols-4 ${day === null ? "opacity-0" : "opacity-100"}`}>
        {deals.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
