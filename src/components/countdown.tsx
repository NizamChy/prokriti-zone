"use client";

import { useEffect, useState } from "react";
import { toBn } from "@/lib/catalog";

/** Milliseconds until the next midnight in Bangladesh time (UTC+6). */
function msToDhakaMidnight(now: number) {
  const offset = 6 * 3600_000;
  const local = now + offset;
  const nextMidnight = Math.floor(local / 86400_000 + 1) * 86400_000;
  return nextMidnight - local;
}

const pad = (n: number) => toBn(String(n).padStart(2, "0"));

export function DealCountdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(msToDhakaMidnight(Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const s = left === null ? null : Math.floor(left / 1000);
  const parts = [
    { label: "ঘণ্টা", value: s === null ? null : Math.floor(s / 3600) },
    { label: "মিনিট", value: s === null ? null : Math.floor((s % 3600) / 60) },
    { label: "সেকেন্ড", value: s === null ? null : s % 60 },
  ];

  return (
    <div className="flex items-start gap-3 sm:gap-5" role="timer" aria-label="অফার শেষ হতে বাকি">
      {parts.map((p, i) => (
        <div key={p.label} className="flex items-start gap-3 sm:gap-5">
          <div className="min-w-[56px] text-center">
            <p className="font-en text-[34px] font-bold leading-none tabular-nums sm:text-[44px]">
              {p.value === null ? "--" : pad(p.value)}
            </p>
            <p className="mt-2 text-[13px] text-muted">{p.label}</p>
          </div>
          {i < parts.length - 1 && <span className="pt-2 text-2xl font-bold text-gold">:</span>}
        </div>
      ))}
    </div>
  );
}
