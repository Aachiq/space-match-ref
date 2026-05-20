"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { useInView } from "framer-motion";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const testimonials = [
  {
    text: "I uploaded a photo of my bare living room on a Tuesday evening. By Wednesday morning I had a full furniture layout with pieces I could actually buy. Incredible.",
    author: "Layla Al Mansouri",
    rating: 5,
    location: "Interior Enthusiast, Dubai",
  },
  {
    text: "The AI correctly identified that my bedroom had north-facing light and recommended warmer tones. The final render looked better than anything I'd imagined myself.",
    author: "Ahmed Khalil",
    rating: 5,
    location: "Homeowner, Abu Dhabi",
  },
  {
    text: "Three rooms redesigned in one afternoon. Every piece showed in-stock availability. We ordered the dining set the same day and it arrived within the week.",
    author: "Sara Hamdan",
    rating: 5,
    location: "Interior Designer, Sharjah",
  },
];

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? GOLD : "none"} stroke={GOLD} strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function TestimonialsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const t = testimonials[current];

  return (
    <section ref={ref} className="py-20 md:py-28" style={{ backgroundColor: "#fff" }}>
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.25em] font-medium mb-3" style={{ color: GOLD }}>
            Client Stories
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold"
            style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
          >
            What Our{" "}
            <span style={{ color: GOLD }}>Clients</span> Say
          </h2>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <div className="relative overflow-hidden" style={{ minHeight: "220px" }}>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.45, ease: "easeInOut" }}
                className="rounded-2xl p-8 md:p-10 text-center"
                style={{ border: "1px solid #f0ede8", backgroundColor: "#FAFAF8" }}
              >
                <div className="flex justify-center gap-1 mb-6">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} filled={idx < t.rating} />
                  ))}
                </div>

                <p className="text-base md:text-lg text-gray-600 leading-relaxed italic mb-8">
                  &ldquo;{t.text}&rdquo;
                </p>

                <div className="flex items-center justify-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: GOLD }}
                  >
                    {t.author[0]}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold" style={{ color: TEXT }}>
                      {t.author}
                    </p>
                    <p className="text-xs text-gray-400">{t.location}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                aria-label={`Go to testimonial ${idx + 1}`}
                className="transition-all duration-300 rounded-full"
                style={{
                  width: idx === current ? "24px" : "8px",
                  height: "8px",
                  backgroundColor: idx === current ? GOLD : "#e5e0d8",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
