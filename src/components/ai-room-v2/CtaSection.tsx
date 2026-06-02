"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
function scrollToAiTool() {
  document.getElementById("ai-room-tool-section")?.scrollIntoView({ behavior: "smooth" });
}

const GOLD = "#C9A96E";

export default function CtaSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="py-20 md:py-28 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #1a1510 0%, #111 50%, #1a1510 100%)",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,169,110,0.12) 0%, transparent 70%)",
        }}
      />
      <div className="max-w-2xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <p className="text-xs uppercase tracking-[0.3em] font-medium mb-5" style={{ color: GOLD }}>
            Start for Free
          </p>
          <h2
            className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Try AI Room Design{" "}
            <span style={{ color: GOLD }}>Now</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed mb-10 max-w-md mx-auto">
            No account required. Upload your photo, choose a style, and receive a
            photorealistic redesign with real SpaceMatch furniture in under a minute.
          </p>
          <button
            onClick={scrollToAiTool}
            className="px-10 py-4 font-semibold text-sm tracking-wide transition-all duration-300 hover:opacity-90 hover:scale-105"
            style={{
              backgroundColor: GOLD,
              color: "#fff",
              borderRadius: 4,
            }}
          >
            Start Designing, It&apos;s Free
          </button>
          <p className="text-xs text-gray-600 mt-5">
            No sign-up required · Results in under 60 seconds · UAE delivery available
          </p>
        </motion.div>
      </div>
    </section>
  );
}
