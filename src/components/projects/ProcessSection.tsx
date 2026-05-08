"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    number: "01",
    title: "Submit Request",
    description:
      "Share your vision, requirements, and budget through our detailed project form",
  },
  {
    number: "02",
    title: "Vendor Matching",
    description:
      "We carefully select and connect you with 3-5 premium vendors specializing in your needs",
  },
  {
    number: "03",
    title: "Review Proposals",
    description:
      "Compare detailed quotes, designs, and timelines from matched vendors",
  },
  {
    number: "04",
    title: "Project Execution",
    description:
      "We coordinate all vendors, manage timelines, and ensure quality delivery",
  },
];

export default function ProcessSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      id="process"
      className="py-24 md:py-32"
      style={{ backgroundColor: "#1a1a1a" }}
      ref={ref}
    >
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p
            className="text-xs font-semibold tracking-[3px] uppercase mb-4"
            style={{ color: "#c9a96e" }}
          >
            OUR PROCESS
          </p>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            How We Make It{" "}
            <span
              className="italic"
              style={{ color: "#c9a96e", fontFamily: "var(--font-playfair), serif" }}
            >
              Seamless
            </span>
          </h2>
          <p className="text-base mt-4 max-w-2xl mx-auto" style={{ color: "#999" }}>
            From initial consultation to final installation, we manage every detail of your custom project with precision and care.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-0">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex items-center w-full mb-6">
                {i > 0 && (
                  <div
                    className="flex-1 h-px hidden md:block"
                    style={{ backgroundColor: "rgba(201,169,110,0.3)" }}
                  />
                )}
                {i === 0 && <div className="flex-1 hidden md:block" />}
                <span
                  className="text-6xl flex-shrink-0 px-3"
                  style={{
                    color: "#c9a96e",
                    opacity: 0.4,
                    fontFamily: "var(--font-playfair), serif",
                    lineHeight: 1,
                    fontWeight: 300,
                  }}
                >
                  {step.number}
                </span>
                {i < steps.length - 1 && (
                  <div
                    className="flex-1 h-px hidden md:block"
                    style={{ backgroundColor: "rgba(201,169,110,0.3)" }}
                  />
                )}
                {i === steps.length - 1 && <div className="flex-1 hidden md:block" />}
              </div>
              <h3
                className="text-lg font-bold text-white mb-3"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                {step.title}
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed max-w-[220px] mx-auto">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
