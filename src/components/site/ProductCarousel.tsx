"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import BrowserFrame from "@/components/site/BrowserFrame";
import type { Product } from "@/content/products";

const INTERVAL_MS = 6500;

// Rotating showcase of published products. Autoplay pauses while the visitor
// hovers or focuses inside it, and never runs for reduced-motion users.
export default function ProductCarousel({ slides }: { slides: Product[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;

  const go = (next: number) => setIndex(((next % count) + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Our products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
      className="group"
    >
      <BrowserFrame tone="navy">
        <div className="relative h-[430px] overflow-hidden bg-dp-navy sm:h-[450px]">
          {slides.map((p, i) => {
            const active = i === index;
            return (
              <div
                key={p.slug}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${p.name}`}
                aria-hidden={!active}
                className={`absolute inset-0 flex flex-col transition-opacity duration-700 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
              >
                <div className="relative min-h-0 flex-1 overflow-hidden bg-dp-offwhite">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="object-cover object-top transition-transform duration-[6000ms] ease-out"
                      style={{ transform: active ? "scale(1.04)" : "scale(1)" }}
                    />
                  ) : null}
                </div>
                <div className="shrink-0 border-t border-dp-line-on-navy bg-dp-navy px-6 pt-5 pb-6">
                  <p className="text-[12px] font-bold tracking-[2px] text-dp-orange uppercase">{p.category}</p>
                  <p className="mt-1 text-2xl font-extrabold text-dp-offwhite">{p.name}</p>
                  <p className="mt-1 max-w-md text-[15px] leading-relaxed text-dp-on-navy-2">{p.line}</p>
                  <Link
                    href={p.href}
                    tabIndex={active ? undefined : -1}
                    className="mt-3 inline-flex items-center gap-2 text-[15px] font-bold text-dp-offwhite underline underline-offset-4 hover:text-dp-orange"
                  >
                    View {p.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-4 bg-dp-navy px-4 py-3">
          <div className="flex items-center gap-2" role="group" aria-label="Choose a product">
            {slides.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${p.name}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-dp-orange" : "w-2.5 bg-dp-on-navy-3/60 hover:bg-dp-offwhite"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous product"
              className="grid h-9 w-9 place-items-center rounded-full border border-dp-line-on-navy text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next product"
              className="grid h-9 w-9 place-items-center rounded-full border border-dp-line-on-navy text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </BrowserFrame>
    </section>
  );
}
