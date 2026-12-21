"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Main image + thumbnails. First image loads with priority. */
export function PackageGallery({
  name,
  image,
  images,
}: {
  name: string;
  image: string;
  images?: string[];
}) {
  const gallery = Array.from(
    new Set([image, ...(images ?? [])].filter(Boolean)),
  );
  const [active, setActive] = useState(0);
  const current = gallery[Math.min(active, gallery.length - 1)];

  function step(direction: 1 | -1) {
    setActive(
      (prev) => (prev + direction + gallery.length) % gallery.length,
    );
  }

  return (
    <div>
      <div className="group relative aspect-[4/3] overflow-hidden rounded-[12px] shadow-lift">
        <Image
          key={current}
          src={current}
          alt={name}
          fill
          priority={active === 0}
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-charcoal/25 via-transparent to-transparent"
        />
        {gallery.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-maroon shadow-soft transition-all hover:bg-gold hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-maroon shadow-soft transition-all hover:bg-gold hover:text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-charcoal/70 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
              {active + 1} / {gallery.length}
            </span>
          </>
        ) : null}
      </div>

      {gallery.length > 1 ? (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1" role="tablist" aria-label="Package photos">
          {gallery.map((src, index) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Photo ${index + 1} of ${name}`}
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[12px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                index === active
                  ? "ring-2 ring-gold ring-offset-2 ring-offset-white"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
