"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useConsultationModal } from "./ConsultationModalContext";

export default function CTASection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const { open } = useConsultationModal();

  return (
    <section
      id="cta"
      className="py-20 md:py-28 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #1a1510 0%, #111 40%, #1a1510 100%)",
      }}
      ref={ref}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,169,110,0.15) 0%, transparent 70%)",
        }}
      />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Ready to <span style={{ color: "#c9a96e" }}>Begin?</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
            Schedule a private consultation to discuss your vision. Our team
            will curate a bespoke proposal tailored to your requirements.
          </p>
          <button
            onClick={() => open("cta_section")}
            className="px-10 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer border-none"
            style={{ backgroundColor: "white", color: "#111" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#c9a96e";
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow =
                "0 10px 30px rgba(201,169,110,0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "white";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            Book a Consultation
          </button>
        </motion.div>
      </div>
    </section>
  );
}
