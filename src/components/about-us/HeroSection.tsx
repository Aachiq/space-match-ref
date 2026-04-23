"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { trackEvent } from "@/lib/analytics";

const slides = [
  {
    image:
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080",
    alt: "Spacematch luxury living room",
    heading:
      "About Spacematch - Luxury Furniture for Elite UAE Home",
  },
  {
    image: "/about/hero_1.webp",
    alt: "Spacematch luxury bedroom interior",
    heading: "Where Exceptional Design Meets Uncompromising Craftsmanship",
  },
  {
    image: "/about/hero_2.webp",
    alt: "Spacematch luxury dining space",
    heading: "Exclusive Designer Furniture for Refined Dubai Living",
  },
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goTo = useCallback(
    (index: number) => {
      if (transitioning) return;
      setTransitioning(true);
      setCurrent(index);
      trackEvent("about_hero_slide_changed", {
        slide_index: index,
        interaction: "manual",
      });
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      transitionTimer.current = setTimeout(() => setTransitioning(false), 700);
    },
    [transitioning],
  );

  useEffect(() => {
    return () => {
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => {
        const next = (c + 1) % slides.length;
        trackEvent("about_hero_slide_changed", {
          slide_index: next,
          interaction: "auto",
        });
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full h-[90vh] min-h-[560px] overflow-hidden">
      {/* Background images — crossfade */}
      {slides.map((slide, i) => (
        <div
          key={slide.image}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? 1 : 0 }}
          aria-hidden={i !== current}
        >
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            className="object-cover"
            priority={i === 0}
            sizes="100vw"
          />
          {/* Symmetrical dark overlay for centred text readability */}
          <div className="absolute inset-0 bg-black/50" />
        </div>
      ))}

      {/* Content — centred vertically and horizontally */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        {/* Heading block: fixed height so slides crossfade on top of each other */}
        <div className="relative w-full max-w-3xl" style={{ minHeight: "200px" }}>
          {slides.map((slide, i) => (
            <h1
              key={slide.heading}
              className="font-playfair font-semibold text-4xl md:text-5xl lg:text-6xl text-white leading-tight absolute top-0 left-0 w-full transition-opacity duration-700 ease-in-out"
              style={{ opacity: i === current ? 1 : 0 }}
              aria-hidden={i !== current}
            >
              {slide.heading}
            </h1>
          ))}
        </div>

        {/* Fixed CTA — always visible below heading block */}
        <div className="mt-10">
          <Link
            href="/category/all"
            className="inline-block border border-[#d6ac60] text-[#d6ac60] px-8 py-3 text-xs uppercase tracking-[0.25em] font-sans hover:bg-[#d6ac60] hover:text-black transition-all duration-300"
          >
            Explore Our Collections
          </Link>
        </div>
      </div>

      {/* Dot indicators */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="w-2 h-2 rounded-full transition-all duration-300"
            style={{
              backgroundColor:
                i === current ? "#d6ac60" : "rgba(255,255,255,0.45)",
              transform: i === current ? "scale(1.35)" : "scale(1)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
