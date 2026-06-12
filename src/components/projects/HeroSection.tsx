"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useConsultationModal } from "./ConsultationModalContext";

export default function HeroSection() {
  const { open } = useConsultationModal();

  const images = [
    "/images/projects/hero/img1.webp",
    "/images/projects/hero/img2.webp",
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section
      id="hero"
      className="relative w-full flex items-center justify-center overflow-hidden projects-hero-height"
    >
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "linear" }}
          >
            <Image
              src={images[index]}
              alt="Luxury interior design project"
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 pointer-events-none projects-hero-overlay" />
      </div>

      <div className="absolute bottom-6 z-20 flex gap-2 left-1/2 -translate-x-1/2">
        {images.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`border-none cursor-pointer p-0 transition-all duration-300 rounded-full opacity-80 h-2 ${i === index ? "w-[18px] bg-[#c9a96e]" : "w-2 bg-white"}`}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="relative z-10 text-center px-6"
      >
        <h1 className="font-playfair text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1]">
          <span className="block sm:inline">Bespoke Interiors.</span>
          <br className="hidden sm:block" />
          <span className="block sm:inline text-[#c9a96e]">Seamlessly Curated.</span>
        </h1>

        <p className="text-base text-white/90 mb-8 mx-auto leading-relaxed max-w-[500px]">
          Our curation team hand-selects the most distinguished partners across
          the UAE to bring your vision to life with discreet, white-glove
          execution.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
          <button
            onClick={() => open("hero")}
            className="flex items-center gap-2 text-sm font-medium px-[28px] py-[14px] rounded-[6px] bg-[#c9a96e] text-white transition-all duration-300 cursor-pointer border-none hover:bg-[#b8943d] hover:-translate-y-0.5"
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
            className="text-sm font-medium px-[28px] py-[14px] rounded-[6px] bg-transparent text-[#c9a96e] border border-[#c9a96e] transition-all duration-300 cursor-pointer hover:bg-[rgba(201,169,110,0.1)] hover:border-[#b8943d]"
          >
            View Completed Projects
          </button>
        </div>

        <p className="text-xs text-white/50">
          All inquiries handled with strict confidentiality
        </p>
      </motion.div>
    </section>
  );
}
