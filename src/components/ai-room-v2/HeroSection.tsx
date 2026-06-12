"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const GOLD = "#C9A96E";

const slides = [
  { src: "/images/ai-room/hero-1.webp", alt: "AI room design – before and after living room" },
  { src: "/images/ai-room/hero-2.webp", alt: "AI room design – luxury bedroom redesign" },
];

const scrollToTool = () => {
  const el = document.getElementById("ai-room-tool-section");
  if (!el) return;
  const offset = 140;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "smooth" });
};

const scrollToProcess = () => {
  const el = document.getElementById("how-it-works");
  if (!el) return;
  const offset = 140;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "smooth" });
};

export default function HeroSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative w-full overflow-hidden page-hero-standard">
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slides[current].src}
            alt={slides[current].alt}
            fill
            priority={current === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 40%, rgba(0,0,0,0.6) 100%)",
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="max-w-3xl w-full"
        >
          <p
            className="text-xs uppercase tracking-[0.3em] mb-3 md:mb-5 font-medium"
            style={{ color: GOLD }}
          >
            AI-Powered Design Tool
          </p>
          <h1
            className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-3 md:mb-6 leading-tight"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Redesign Any Room,
            <br />
            In Under{" "}
            <em style={{ color: GOLD, fontStyle: "italic" }}><span className="text-[36px] sm:text-[70px]" style={{ lineHeight: 1 }}>1</span> Minute.</em>
          </h1>
          <p
            className="text-sm md:text-lg mb-5 md:mb-10 leading-relaxed mx-auto"
            style={{ color: "rgba(255,255,255,0.8)", maxWidth: 540 }}
          >
            Upload a photo of any room. Select your preferred style. AI Room
            Design returns a photorealistic concept with real furniture matched
            from SpaceMatch&apos;s verified catalogue.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={scrollToTool}
              className="px-5 py-3 md:px-8 md:py-4 font-semibold text-sm tracking-wide transition-all duration-300 hover:opacity-90 hover:scale-105"
              style={{
                backgroundColor: GOLD,
                color: "#fff",
                borderRadius: 4,
              }}
            >
              Try It Now, Free
            </button>
            <button
              onClick={scrollToProcess}
              className="px-5 py-3 md:px-8 md:py-4 font-semibold text-sm tracking-wide transition-all duration-300 hover:bg-white/10"
              style={{
                backgroundColor: "transparent",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.5)",
                borderRadius: 4,
              }}
            >
              See How It Works
            </button>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-2 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className="transition-all duration-300"
            style={{
              width: i === current ? 24 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === current ? GOLD : "rgba(255,255,255,0.4)",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      <div className="absolute bottom-10 right-0 left-0 flex justify-center z-10 pointer-events-none">
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute bottom-0"
          style={{ marginBottom: -32 }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>
      </div>
    </section>
  );
}
