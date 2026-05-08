"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { useConsultationModal } from "./ConsultationModalContext";

interface CTASectionProps {
  consultationHref?: string;
}

const buttonClass =
  "px-10 py-4 text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer";
const buttonStyle: React.CSSProperties = {
  backgroundColor: "transparent",
  color: "white",
  border: "1px solid white",
  borderRadius: 9999,
};

function handleMouseEnter(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.backgroundColor = "white";
  e.currentTarget.style.color = "#111";
  e.currentTarget.style.transform = "translateY(-2px)";
}
function handleMouseLeave(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.backgroundColor = "transparent";
  e.currentTarget.style.color = "white";
  e.currentTarget.style.transform = "translateY(0)";
}

function ModalButton() {
  const { open } = useConsultationModal();
  return (
    <button
      onClick={() => open("cta_section")}
      className={buttonClass}
      style={buttonStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      Book a Consultation
    </button>
  );
}

export default function CTASection({ consultationHref }: CTASectionProps = {}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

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
          {consultationHref ? (
            <Link
              href={consultationHref}
              className={buttonClass}
              style={{ ...buttonStyle, display: "inline-block" }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              Book a Consultation
            </Link>
          ) : (
            <ModalButton />
          )}
        </motion.div>
      </div>
    </section>
  );
}
