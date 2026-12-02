"use client";

import Image from "next/image";
import { useState } from "react";

/** Main photo with thumbnails underneath when a product has more than one. */
export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  return (
    <div>
      {/* data-product-image: the fly-to-cart animation starts from this box */}
      <div data-product-image className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-sand">
        <Image
          key={current}
          src={current}
          alt={images.length > 1 ? `${name}, ছবি ${index + 1}` : name}
          fill
          priority={index === 0}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="animate-fade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
        />
      </div>
      {images.length > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                onClick={() => setIndex(i)}
                aria-label={`ছবি ${i + 1}`}
                aria-current={i === index}
                className={`relative block size-[72px] overflow-hidden rounded-md border-2 transition sm:size-20 ${
                  i === index ? "border-gold" : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
