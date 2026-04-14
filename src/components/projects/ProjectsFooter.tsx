"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const shopLinks = [
  "Living Room",
  "Bedroom",
  "Dining Room",
  "Office",
  "Outdoor",
  "Lighting",
];
const quickLinks = [
  "About Us",
  "Our Process",
  "Portfolio",
  "Testimonials",
  "Careers",
  "Press",
];

export default function ProjectsFooter() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <footer
      ref={ref}
      style={{ backgroundColor: "#0a0a0a" }}
      className="pt-16 pb-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="max-w-7xl mx-auto px-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="text-xl font-semibold mb-4">
              <span className="text-white">Space</span>
              <span style={{ color: "#c9a96e" }}>Match</span>
              <span className="text-white">.ae</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              The Gulf&apos;s premier private concierge platform for luxury
              interior design. Connecting discerning clients with world-class
              designers and premium vendors.
            </p>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wide">
              SHOP
            </h4>
            <ul className="space-y-2.5">
              {shopLinks.map((link) => (
                <li key={link}>
                  <span className="text-gray-500 text-sm hover:text-gray-300 transition-colors cursor-pointer">
                    {link}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wide">
              QUICK LINKS
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link}>
                  <span className="text-gray-500 text-sm hover:text-gray-300 transition-colors cursor-pointer">
                    {link}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-4 tracking-wide">
              CONTACT
            </h4>
            <div className="space-y-2.5 text-gray-500 text-sm">
              <p>hello@spacematch.ae</p>
              <p>+971 4 XXX XXXX</p>
              <p>Dubai, United Arab Emirates</p>
            </div>
            <div className="mt-6">
              <p className="text-gray-500 text-xs mb-2">Newsletter</p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 text-sm rounded-l-lg border-none outline-none"
                  style={{
                    backgroundColor: "#1a1a1a",
                    color: "white",
                  }}
                />
                <button
                  className="px-4 py-2 text-xs font-semibold rounded-r-lg border-none cursor-pointer transition-colors duration-300"
                  style={{ backgroundColor: "#c9a96e", color: "#111" }}
                >
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className="pt-6 text-center"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <p className="text-gray-600 text-xs">
            &copy; {new Date().getFullYear()} SpaceMatch.ae. All rights
            reserved.
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
