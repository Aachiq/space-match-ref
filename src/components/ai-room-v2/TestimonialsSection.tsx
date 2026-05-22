"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const testimonials = [
  {
    quote:
      "I uploaded a photo of my bare living room on a Tuesday evening. By Wednesday morning I had a full furniture layout with pieces I could actually buy. Incredible.",
    name: "Layla Al Mansouri",
    role: "Interior Enthusiast, Dubai",
    rating: 5,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80",
    imageAlt: "Luxury living room design",
  },
  {
    quote:
      "The AI correctly identified that my bedroom had north-facing light and recommended warmer tones. The final render looked better than anything I'd imagined myself.",
    name: "Ahmed Khalil",
    role: "Homeowner, Abu Dhabi",
    rating: 5,
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=500&q=80",
    imageAlt: "Luxury bedroom design",
  },
  {
    quote:
      "Three rooms redesigned in one afternoon. Every piece showed in-stock availability. We ordered the dining set the same day and it arrived within the week.",
    name: "Sara Hamdan",
    role: "Interior Designer, Sharjah",
    rating: 5,
    image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500&q=80",
    imageAlt: "Luxury dining room design",
  },
];

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill={filled ? GOLD : "none"}
      stroke={GOLD}
      strokeWidth="2"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function TestimonialsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-10 md:py-14" style={{ backgroundColor: "#fff" }}>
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

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.12 * i }}
              className="rounded-2xl overflow-hidden"
              style={{ border: "1px solid #f0ede8", backgroundColor: "#FAFAF8" }}
            >
              <div className="relative h-44 w-full overflow-hidden">
                <Image
                  src={t.image}
                  alt={t.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/30" />
              </div>
              <div className="p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} filled={idx < t.rating} />
                  ))}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-5 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4" style={{ borderTop: "1px solid #f0ede8" }}>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: GOLD }}
                  >
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: TEXT }}>
                      {t.name}
                    </p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
