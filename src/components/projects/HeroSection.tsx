"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useConsultationModal } from "./ConsultationModalContext";

export default function HeroSection() {
  const { open } = useConsultationModal();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  // NEW FEATURE: images slider
  const images = [
    "/images/projects/hero/img1.webp", // exterior (1st)
    "/images/projects/hero/img2.webp",
  ];

  const [index, setIndex] = useState(0);

  const nextImage = () => {
    setIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{ height: "calc(100vh - 88px)", position: "relative" }}
    >
      {/* BACKGROUND IMAGE (NOW ROTATABLE) */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${images[index]})`,
          y: bgY,
          scale: 1.1,
        }}
      />

      {/* overlay */}
      {/* <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
      /> */}

      {/* ✅ NEW: arrows for rotation */}
      <button
        onClick={prevImage}
        className="absolute left-5 z-20 text-white p-2"
        style={{ top: "50%", transform: "translateY(-50%)" }}
      >
        <ChevronLeft size={30} />
      </button>

      <button
        onClick={nextImage}
        className="absolute right-5 z-20 text-white p-2"
        style={{ top: "50%", transform: "translateY(-50%)" }}
      >
        <ChevronRight size={30} />
      </button>

      {/* dots indicator */}
      <div
        className="absolute bottom-6 z-20 flex gap-2"
        style={{ left: "50%", transform: "translateX(-50%)" }}
      >
        {images.map((_, i) => (
          <div
            key={i}
            onClick={() => setIndex(i)}
            style={{
              width: i === index ? "18px" : "8px",
              height: "8px",
              backgroundColor: i === index ? "#c9a96e" : "white",
              borderRadius: "999px",
              cursor: "pointer",
              transition: "0.3s",
              opacity: 0.8,
            }}
          />
        ))}
      </div>

      {/* overlay content (UNCHANGED) */}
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
            onClick={() => open("hero")}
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
