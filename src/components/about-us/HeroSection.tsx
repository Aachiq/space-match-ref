"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    image:
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080",
    alt: "Spacematch luxury living room",
    heading:
      "About Spacematch — A New Standard in Luxury Furniture & Interior Solutions",
  },
  {
    image:
      "https://images.pexels.com/photos/1571453/pexels-photo-1571453.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080",
    alt: "Spacematch luxury bedroom interior",
    heading:
      "Where Exceptional Design Meets Uncompromising Craftsmanship",
  },
  {
    image:
      "https://images.pexels.com/photos/2062431/pexels-photo-2062431.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080",
    alt: "Spacematch luxury dining space",
    heading:
      "Curating the World's Finest Interiors for Dubai & the UAE",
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
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      transitionTimer.current = setTimeout(() => setTransitioning(false), 700);
    },
    [transitioning],
  );

  // Clean up transition timeout on unmount
  useEffect(() => {
    return () => {
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, []);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length);
  }, [current, goTo]);

  const next = useCallback(() => {
    goTo((current + 1) % slides.length);
  }, [current, goTo]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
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
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        </div>
      ))}

      {/* Content layer — text + fixed CTA stacked vertically */}
      <div className="absolute inset-0 flex items-end pb-24">
        <div className="container-custom w-full">
          {/* Heading block: fixed height so slides stack on each other */}
          <div className="relative max-w-2xl mb-10" style={{ minHeight: "220px" }}>
            {slides.map((slide, i) => (
              <h1
                key={slide.heading}
                className="font-playfair text-4xl md:text-5xl lg:text-6xl text-white leading-tight absolute top-0 left-0 w-full transition-opacity duration-700 ease-in-out"
                style={{ opacity: i === current ? 1 : 0 }}
                aria-hidden={i !== current}
              >
                {slide.heading}
              </h1>
            ))}
          </div>

          {/* Fixed CTA — always visible, sits below the heading block */}
          <Link
            href="/category/all"
            className="inline-block border border-[#d6ac60] text-[#d6ac60] px-8 py-3 text-xs uppercase tracking-[0.25em] font-sans hover:bg-[#d6ac60] hover:text-black transition-all duration-300"
          >
            Explore Our Collections
          </Link>
        </div>
      </div>

      {/* Prev arrow */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center border border-white/40 text-white hover:border-[#d6ac60] hover:text-[#d6ac60] transition-all duration-300 bg-black/20 backdrop-blur-sm"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Next arrow */}
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center border border-white/40 text-white hover:border-[#d6ac60] hover:text-[#d6ac60] transition-all duration-300 bg-black/20 backdrop-blur-sm"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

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
