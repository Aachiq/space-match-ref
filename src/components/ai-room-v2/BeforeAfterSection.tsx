"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";

const pairs = [
  {
    label: "Living Room",
    style: "Contemporary",
    before: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=700&q=80",
    after: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700&q=80",
    beforeAlt: "Plain living room before redesign",
    afterAlt: "Luxury living room after AI redesign",
  },
  {
    label: "Bedroom",
    style: "Classic Elegance",
    before: "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=700&q=80",
    after: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=700&q=80",
    beforeAlt: "Plain bedroom before redesign",
    afterAlt: "Luxury bedroom after AI redesign",
  },
];

export default function BeforeAfterSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-20 md:py-28" style={{ backgroundColor: "#FAFAF8" }}>
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.25em] font-medium mb-3" style={{ color: GOLD }}>
            Real Results
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold"
            style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
          >
            Before &amp; After{" "}
            <span style={{ color: GOLD }}>AI Design</span>
          </h2>
          <p className="text-gray-500 mt-4 max-w-md mx-auto text-sm leading-relaxed">
            See the transformation that AI-powered redesign delivers — same room,
            completely new atmosphere.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {pairs.map((pair, i) => (
            <motion.div
              key={pair.label}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.15 * i }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm"
              style={{ border: "1px solid #f0ede8" }}
            >
              <div className="grid grid-cols-2">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={pair.before}
                    alt={pair.beforeAlt}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <span
                    className="absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded"
                    style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "#fff" }}
                  >
                    Before
                  </span>
                </div>
                <div className="relative aspect-[4/3]">
                  <Image
                    src={pair.after}
                    alt={pair.afterAlt}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <span
                    className="absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded"
                    style={{ backgroundColor: GOLD, color: "#fff" }}
                  >
                    After
                  </span>
                  <div
                    className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded font-medium"
                    style={{ backgroundColor: "rgba(0,0,0,0.6)", color: GOLD }}
                  >
                    AI Design
                  </div>
                </div>
              </div>
              <div className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm" style={{ color: TEXT }}>
                    {pair.label}
                  </p>
                  <p className="text-xs text-gray-400">{pair.style}</p>
                </div>
                <div
                  className="text-xs px-3 py-1.5 rounded-full font-medium"
                  style={{ backgroundColor: `${GOLD}15`, color: GOLD }}
                >
                  AI Generated
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
