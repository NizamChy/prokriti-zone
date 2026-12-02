"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Slide } from "@/lib/catalog";

const INTERVAL = 6500;

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((dir: number) => setIndex((i) => (i + dir + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, go, slides.length]);

  return (
    <section
      className="relative h-[460px] overflow-hidden rounded-lg bg-ink sm:h-[520px] lg:h-[600px]"
      aria-roledescription="carousel"
      aria-label="প্রধান অফার"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {slides.map((s, i) => {
        const active = i === index;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${active ? "opacity-100" : "opacity-0"}`}
            aria-hidden={!active}
          >
            <Image
              src={s.image}
              alt=""
              fill
              priority={i === 0}
              sizes="(min-width: 1240px) 1200px, 100vw"
              className={`object-cover ${active ? "animate-kenburns" : ""}`}
            />
            {/* Figma: dark gradient from the top fading out */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 from-15% via-black/35 to-black/10" />
            {active && (
              <div className="absolute inset-x-0 top-[13%] mx-auto flex max-w-[720px] flex-col items-center px-6 text-center text-white">
                <h1 className="animate-rise text-[34px] font-bold leading-[1.15] sm:text-5xl lg:text-[64px]">{s.title}</h1>
                {s.text && <p className="animate-rise mt-5 text-lg text-white/85 [animation-delay:120ms] sm:text-xl">{s.text}</p>}
                {s.ctaLabel && s.ctaHref && (
                  <Link href={s.ctaHref} className="animate-rise btn btn-gold mt-8 px-8 py-4 text-lg [animation-delay:240ms]">
                    {s.ctaLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
      <>
      <button
        onClick={() => go(-1)}
        aria-label="আগের স্লাইড"
        className="absolute left-4 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-gold-gradient sm:grid lg:left-[60px]"
      >
        <ChevronLeft size={26} />
      </button>
      <button
        onClick={() => go(1)}
        aria-label="পরের স্লাইড"
        className="absolute right-4 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-gold-gradient sm:grid lg:right-[60px]"
      >
        <ChevronRight size={26} />
      </button>

      <div className="absolute bottom-24 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-28">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setIndex(i)}
            aria-label={`স্লাইড ${i + 1}`}
            aria-current={i === index}
            className={`h-2 rounded-full transition-all duration-500 ${i === index ? "w-8 bg-gold-gradient" : "w-2 bg-white/60 hover:bg-white"}`}
          />
        ))}
      </div>
      </>
      )}
    </section>
  );
}
