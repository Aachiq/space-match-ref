"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const advantages = [
  {
    badge: "96% FASTER",
    title: "Instant Results",
    desc: "Traditional interior design takes 2–6 weeks of back-and-forth. AI Room Design delivers a complete photorealistic concept in under 30 seconds from a single uploaded photo.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
  },
  {
    badge: "PHOTOREALISTIC",
    title: "True-to-Life Visualisation",
    desc: "Every AI render accounts for your room's actual dimensions, natural light, and wall finish — producing results that accurately reflect how your space will look when furnished.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/>
      </svg>
    ),
  },
  {
    badge: "REAL PRODUCTS",
    title: "Shoppable Furniture Matches",
    desc: "Every piece shown in your AI design is matched to a real product in the SpaceMatch.ae catalogue. Dimensions, pricing, and vendor information are available at a click.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 9V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v2"/>
        <path d="M2 9h20"/>
        <path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/>
        <path d="M10 14h4"/>
      </svg>
    ),
  },
  {
    badge: "PROFESSIONAL GRADE",
    title: "Designer-Quality Output",
    desc: "The AI model is trained on thousands of award-winning Gulf interiors, producing concepts that reflect current design standards across Dubai, Abu Dhabi, and the wider GCC.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4"/>
        <path d="M8 8H4l-2 8h6M16 8h4l2 8h-6"/>
        <path d="M9 16l1 4h4l1-4"/>
      </svg>
    ),
  },
  {
    badge: "SPATIAL INTELLIGENCE",
    title: "Room-Specific Analysis",
    desc: "Rather than applying a generic template, the AI reads structural cues from your photo — ceiling height, window placement, floor type — and generates a concept tailored to your actual space.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7"/>
        <path d="M21 21l-4.35-4.35"/>
        <path d="M8 11h6M11 8v6"/>
      </svg>
    ),
  },
  {
    badge: "FULLY ADJUSTABLE",
    title: "Style & Budget Control",
    desc: "Select from six curated design styles and set your AED budget range before generating. The AI adapts its furniture selections and design approach to your stated parameters.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="6" x2="20" y2="6"/>
        <line x1="4" y1="12" x2="20" y2="12"/>
        <line x1="4" y1="18" x2="20" y2="18"/>
        <circle cx="8" cy="6" r="2" fill="currentColor" stroke="none"/>
        <circle cx="16" cy="12" r="2" fill="currentColor" stroke="none"/>
        <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none"/>
      </svg>
    ),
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
            WHY AI ROOM DESIGN WORKS
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold mb-5"
            style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
          >
            Key Advantages
          </h2>
          <p
            className="text-sm md:text-base leading-relaxed mx-auto"
            style={{ color: "#6b7280", maxWidth: 680 }}
          >
            AI Room Design by SpaceMatch.ae combines spatial analysis, generative rendering, and a curated furniture catalogue to deliver results that were previously available only through commissioned interior professionals.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {advantages.map((adv, i) => (
            <motion.div
              key={adv.title}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.08 * i }}
              className="group rounded-2xl p-6"
              style={{
                backgroundColor: "#f5f3ef",
                border: "1px solid #ece9e3",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              whileHover={{
                y: -6,
                boxShadow: "0 12px 32px rgba(0,0,0,0.10)",
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 group-icon-box"
                  style={{
                    backgroundColor: "#ede9e0",
                    color: GOLD,
                    transition: "background-color 0.3s ease, color 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = GOLD;
                    (e.currentTarget as HTMLDivElement).style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = "#ede9e0";
                    (e.currentTarget as HTMLDivElement).style.color = GOLD;
                  }}
                >
                  {adv.icon}
                </div>
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.1em] px-2.5 py-1 rounded-full"
                  style={{
                    color: GOLD,
                    border: `1px solid ${GOLD}55`,
                    backgroundColor: `${GOLD}12`,
                  }}
                >
                  {adv.badge}
                </span>
              </div>

              <h3
                className="font-bold text-base mb-2.5"
                style={{ color: TEXT, fontFamily: "var(--font-playfair), serif" }}
              >
                {adv.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "#6b7280" }}>
                {adv.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
