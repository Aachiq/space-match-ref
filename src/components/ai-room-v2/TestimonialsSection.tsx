"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const testimonials = [
  {
    quote:
      "I had a rough idea of what I wanted for my living room but couldn't pull it together. I uploaded a photo, picked a style, and within a minute I had something I could actually react to. I didn't go with every piece it suggested, but it gave me a real starting point. Ended up ordering 4 items from the list.",
    name: "Layla Al Mansouri",
    role: "Interior Enthusiast, Dubai",
    rating: 4,
  },
  {
    quote:
      "Honestly didn't expect much, but the result was genuinely useful. The room render looked close enough to my actual space that I could see how the furniture would sit. The delivery estimate was accurate too. The sofa arrived in 5 days.",
    name: "Ahmed Khalil",
    role: "Homeowner, Abu Dhabi",
    rating: 5,
  },
  {
    quote:
      "I use it to give clients a quick visual before full planning. It saves time in early discussions by showing real design intent instead of descriptions. AI also helps ensure consistent, realistic elements that match the space in a precise way.",
    name: "Sara Hamdan",
    role: "Interior Designer, Sharjah",
    rating: 4,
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

function TestimonialCard({ t }: { t: typeof testimonials[number] }) {
  return (
    <div
      className="rounded-2xl overflow-hidden h-full"
      style={{ border: "1px solid #f0ede8", backgroundColor: "#FAFAF8" }}
    >
      <div className="p-6 flex flex-col h-full">
        <div className="flex gap-0.5 mb-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <StarIcon key={idx} filled={idx < t.rating} />
          ))}
        </div>
        <p className="text-sm text-gray-600 leading-relaxed mb-5 italic flex-grow">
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
    </div>
  );
}

export default function TestimonialsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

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

        {/* Desktop: 3-column grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.12 * i }}
              className="h-full"
            >
              <TestimonialCard t={t} />
            </motion.div>
          ))}
        </div>

        {/* Mobile: auto carousel */}
        <div className="md:hidden">
          <div className="relative overflow-hidden" style={{ minHeight: 280 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="w-full"
              >
                <TestimonialCard t={testimonials[current]} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-2 mt-5">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                style={{
                  width: i === current ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i === current ? GOLD : "#e5e0d8",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  transition: "width 0.3s ease, background-color 0.3s ease",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
