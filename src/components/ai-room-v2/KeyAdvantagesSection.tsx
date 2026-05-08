"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const advantages = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <path d="M3 9h18M9 21V9"/>
        <circle cx="15.5" cy="15.5" r="2.5"/>
        <path d="M21 21l-1.5-1.5"/>
      </svg>
    ),
    title: "Upload Your Room Photo",
    desc: "Take a snapshot of your existing space — any angle, any lighting. Our AI handles the rest, from depth detection to furniture placement.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r="2.5"/>
        <circle cx="6.5" cy="17.5" r="2.5"/>
        <circle cx="17.5" cy="17.5" r="2.5"/>
        <path d="M13.5 9v3l-4 5M13.5 9v3l4 5"/>
      </svg>
    ),
    title: "Choose a Design Style",
    desc: "Select from Contemporary, Classic, Minimalist, Bohemian, Art Deco, and more. Our AI matches your taste to hundreds of curated furniture options.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
        <path d="M12 6v6l4 2"/>
      </svg>
    ),
    title: "AI Analyses Your Space",
    desc: "In seconds, our model detects room dimensions, light sources, and existing elements — building a photorealistic redesign concept tailored to your space.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        <line x1="12" y1="12" x2="12" y2="12.01"/>
      </svg>
    ),
    title: "Smart Furniture Matching",
    desc: "Every recommended piece is sourced from SpaceMatch's live catalogue — with real prices, real stock, and same-week delivery across the UAE.",
  },
];

export default function KeyAdvantagesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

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
            Why Choose AI Room Design
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold"
            style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
          >
            Key Advantages
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {advantages.map((adv, i) => (
            <motion.div
              key={adv.title}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 * i }}
              className="group rounded-xl p-6 transition-shadow duration-300 hover:shadow-lg"
              style={{
                backgroundColor: "#FAFAF8",
                border: "1px solid #f0ede8",
              }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-colors duration-300 group-hover:bg-opacity-100"
                style={{ backgroundColor: `${GOLD}15`, color: GOLD }}
              >
                {adv.icon}
              </div>
              <h3
                className="font-bold text-base mb-3"
                style={{ color: TEXT, fontFamily: "var(--font-playfair), serif" }}
              >
                {adv.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">{adv.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
