"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

export default function IntroSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="py-20 md:py-28"
      style={{ backgroundColor: "#FAFAF8" }}
    >
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <p
            className="text-xs uppercase tracking-[0.25em] font-medium mb-4"
            style={{ color: GOLD }}
          >
            About the Tool
          </p>
          <h2
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: TEXT,
              lineHeight: 1.45,
            }}
          >
            Your Space, Redesigned by
            <span
              className="block mt-1"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              <span
                style={{
                  color: TEXT,
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                Space
              </span>
              <span
                style={{
                  color: GOLD,
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                Match
              </span>
              <span
                style={{
                  color: TEXT,
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                {" "}
                AI
              </span>
            </span>
          </h2>
          <p className="text-gray-500 text-base leading-relaxed mb-5">
            SpaceMatch&apos;s AI Room Design tool analyses the dimensions,
            lighting, and existing elements of your room photo, then generates a
            fully furnished photorealistic concept — using only pieces available
            in our verified catalogue.
          </p>
          <p className="text-gray-500 text-base leading-relaxed mb-8">
            No design experience needed. In just a few clicks, you&apos;ll have
            a curated mood board with real prices, real availability, and real
            delivery to the UAE.
          </p>
          <ul className="space-y-3">
            {[
              "Photorealistic AI-generated room renders",
              "Furniture matched from SpaceMatch's live catalogue",
              "Prices and availability shown in real time",
              "Share or download your design concept instantly",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-gray-600"
              >
                <span
                  className="mt-1 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${GOLD}20`, color: GOLD }}
                >
                  <svg
                    width="8"
                    height="8"
                    viewBox="0 0 8 8"
                    fill="currentColor"
                  >
                    <path
                      d="M7 1L3 6.5 1 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative"
        >
          <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/5]">
            <Image
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80"
              alt="Luxury interior AI redesign"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div
            className="absolute -bottom-5 -left-5 bg-white rounded-xl shadow-xl p-4 flex items-center gap-3"
            style={{ border: `1px solid ${GOLD}30` }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${GOLD}15` }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke={GOLD}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold" style={{ color: TEXT }}>
                4.9 / 5 Rating
              </p>
              <p className="text-xs text-gray-400">from 1,200+ designs</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
