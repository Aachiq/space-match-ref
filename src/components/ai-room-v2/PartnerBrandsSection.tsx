"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const brands = [
  "MARAHB LIVING",
  "CASA ELITE",
  "LUMIÈRE",
  "NORDIC CRAFT",
  "ARTISAN HOME",
  "PALAZZO DECOR",
];

export default function PartnerBrandsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      ref={ref}
      className="py-16"
      style={{ backgroundColor: "#FAFAF8", borderTop: "1px solid #f0ede8", borderBottom: "1px solid #f0ede8" }}
    >
      <div className="max-w-5xl mx-auto px-6">
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center text-xs uppercase tracking-[0.3em] text-gray-400 mb-10"
        >
          Our Partner Brands
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="flex flex-wrap items-center justify-center gap-8 md:gap-14"
        >
          {brands.map((brand, i) => (
            <motion.span
              key={brand}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.08 * i }}
              className="text-sm font-bold tracking-widest transition-colors duration-300 cursor-default"
              style={{ color: "#c8c0b4" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = TEXT; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "#c8c0b4"; }}
            >
              {brand}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
