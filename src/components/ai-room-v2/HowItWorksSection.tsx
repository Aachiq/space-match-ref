"use client";

import { motion, useInView } from "framer-motion";
import { useRef, Fragment } from "react";
import { Sparkles } from "lucide-react";

function scrollToAiTool() {
  document.getElementById("ai-room-tool-section")?.scrollIntoView({ behavior: "smooth" });
}

const GOLD = "#C9A96E";

const steps = [
  {
    num: "01",
    mobileLabel: "Upload Photo",
    title: "Upload Your Photo",
    desc: "Snap or upload a photo of any room in your home. Our system supports JPG, PNG, and WebP up to 20 MB.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="17 8 12 3 7 8"/>
        <line x1="12" y1="3" x2="12" y2="15"/>
      </svg>
    ),
  },
  {
    num: "02",
    mobileLabel: "Set Style",
    title: "Set Style Preferences",
    desc: "Choose your preferred design style from our curated library: Contemporary, Classic, Minimalist, Bohemian, Art Deco, or Coastal.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
      </svg>
    ),
  },
  {
    num: "03",
    mobileLabel: "AI Renders",
    title: "AI Processes Your Room",
    desc: "Our model analyses room geometry, natural light, and colour tones, then renders a photorealistic redesign in under 60 seconds.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
    ),
  },
  {
    num: "04",
    mobileLabel: "Get Results",
    title: "Receive Furniture Recommendations",
    desc: "Browse AI-matched pieces from SpaceMatch's verified catalogue. Add favourites to your cart and get them delivered across the UAE.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12V22H4V12"/>
        <path d="M22 7H2v5h20V7z"/>
        <path d="M12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
      </svg>
    ),
  },
];

export default function HowItWorksSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="py-10 md:py-14"
      style={{ backgroundColor: "#111" }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-8 md:mb-14"
        >
          <p className="text-xs uppercase tracking-[0.25em] font-medium mb-3" style={{ color: GOLD }}>
            The Process
          </p>
          <h2
            className="text-2xl md:text-4xl font-bold text-white"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            How AI Room Design{" "}
            <span style={{ color: GOLD }}>Works</span>
          </h2>
        </motion.div>

        {/* ── MOBILE LAYOUT ── */}
        <div className="md:hidden">
          {/* Part 1 — Horizontal stepper */}
          <div className="flex items-start mb-5 px-1">
            {steps.map((step, i) => (
              <Fragment key={step.num}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <div style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    border: "1.5px solid #C9A96E",
                    backgroundColor: "#1e1a14",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                    <span style={{ fontSize: 11, fontWeight: 500, color: "#C9A96E", lineHeight: 1 }}>
                      {step.num}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 8.5,
                    color: "#b0a898",
                    textAlign: "center",
                    marginTop: 5,
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                  }}>
                    {step.mobileLabel}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div style={{
                    flex: 1,
                    height: 1.5,
                    backgroundColor: "rgba(201,169,110,0.4)",
                    marginTop: 14,
                    alignSelf: "flex-start",
                  }} />
                )}
              </Fragment>
            ))}
          </div>

          {/* Part 2 — Slim detail cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {steps.map((step, i) => (
              <div
                key={step.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 10,
                  backgroundColor: i === 0 ? "#221d15" : "#1e1a14",
                  border: `0.5px solid ${i === 0 ? "rgba(200,169,110,0.6)" : "rgba(200,169,110,0.2)"}`,
                }}
              >
                {/* Muted step number */}
                <span style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "rgba(200,169,110,0.25)",
                  fontFamily: "var(--font-playfair), serif",
                  lineHeight: 1,
                  flexShrink: 0,
                  width: 28,
                  textAlign: "center",
                }}>
                  {step.num}
                </span>

                {/* Title + description */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: "#ffffff",
                    lineHeight: 1.3,
                    marginBottom: 2,
                  }}>
                    {step.title}
                  </p>
                  <p style={{
                    fontSize: 9.5,
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.45,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}>
                    {step.desc}
                  </p>
                </div>

                {/* Small icon badge */}
                <div style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  backgroundColor: "rgba(200,169,110,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  color: GOLD,
                  overflow: "hidden",
                }}>
                  <div style={{ transform: "scale(0.58)", transformOrigin: "center" }}>
                    {step.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── DESKTOP LAYOUT ── */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.12 * i }}
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <div
                  className="text-5xl font-bold leading-none"
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    color: `${GOLD}30`,
                  }}
                >
                  {step.num}
                </div>
                <div style={{ color: GOLD }}>
                  {step.icon}
                </div>
              </div>
              <h3
                className="font-bold text-base text-white mb-3"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                {step.desc}
              </p>

              {i < steps.length - 1 && (
                <div
                  className="hidden lg:block absolute top-1/2 -right-5 z-10"
                  style={{ transform: "translateY(-50%)" }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill={GOLD}>
                    <path d="M6 3l5 5-5 5" stroke={GOLD} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center mt-8 md:mt-0"
        >
          <button
            onClick={scrollToAiTool}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 hover:opacity-90 hover:scale-105"
            style={{ backgroundColor: GOLD, color: "#fff" }}
          >
            <Sparkles size={16} />
            Get Started, It&apos;s Free
          </button>
          <p className="mt-4 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            No account required · Results in under 60 seconds
          </p>
        </motion.div>
      </div>
    </section>
  );
}
