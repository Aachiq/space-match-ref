"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useConsultationModal } from "./ConsultationModalContext";

export default function HeroSection() {
  const { open } = useConsultationModal();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{ height: "calc(100vh - 88px)", position: "relative" }}
    >
      <motion.div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1920&q=80')",
          y: bgY,
          scale: 1.1,
        }}
      />
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="relative z-10 text-center px-6"
      >
        <h1
          className="text-5xl sm:text-6xl md:text-7xl font-bold text-white mb-6"
          style={{
            fontFamily: "var(--font-playfair), serif",
            lineHeight: 1.1,
          }}
        >
          Bespoke Interiors.
          <br />
          <span style={{ color: "#c9a96e" }}>Seamlessly Curated.</span>
        </h1>
        <p
          className="text-base text-white mb-8 mx-auto leading-relaxed"
          style={{ maxWidth: "500px", opacity: 0.9 }}
        >
          Our curation team hand-selects the most distinguished partners across
          the UAE to bring your vision to life with discreet, white-glove
          execution.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
          <button
            onClick={open}
            className="flex items-center gap-2 text-sm font-medium transition-all duration-300 cursor-pointer border-none"
            style={{
              padding: "14px 28px",
              borderRadius: "6px",
              backgroundColor: "#c9a96e",
              color: "#fff",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#b8943d";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#c9a96e";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            Begin Your Private Project
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() =>
              document
                .querySelector("#projects")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="text-sm font-medium transition-all duration-300 cursor-pointer"
            style={{
              padding: "14px 28px",
              borderRadius: "6px",
              backgroundColor: "transparent",
              color: "#c9a96e",
              border: "1px solid #c9a96e",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#b8943d";
              e.currentTarget.style.backgroundColor = "rgba(201,169,110,0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#c9a96e";
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            View Completed Projects
          </button>
        </div>
        <p
          className="text-xs text-white"
          style={{ opacity: 0.5 }}
        >
          All inquiries handled with strict confidentiality
        </p>
      </motion.div>
    </section>
  );
}
