"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { Shield, Users, Award, Clock } from "lucide-react";

const stats = [
  {
    icon: Shield,
    title: "Verified Vendors",
    description:
      "All our partners are carefully vetted and certified for premium quality",
  },
  {
    icon: Users,
    title: "Expert Coordination",
    description:
      "Dedicated project manager to handle all vendor communications",
  },
  {
    icon: Award,
    title: "Quality Guarantee",
    description:
      "100% satisfaction guarantee on all completed projects",
  },
  {
    icon: Clock,
    title: "Timely Delivery",
    description:
      "Strict adherence to timelines with regular progress updates",
  },
];

export default function AboutSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="bg-white" ref={ref}>
      <div className="flex flex-col lg:flex-row">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="lg:w-[55%] py-20 md:py-24 px-6 md:px-12 lg:px-16 xl:px-20 flex flex-col justify-center"
        >
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 leading-tight"
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: "#111",
            }}
          >
            A Private Concierge for Your Interior Vision
          </h2>

          <div className="space-y-5 text-gray-600 leading-relaxed">
            <p>
              We are not a marketplace. We are your dedicated partner in
              creating exceptional living spaces through carefully curated
              collaboration with hand-selected artisans and premium vendors.
            </p>
            <p>
              From bespoke furniture commissions to complete villa
              transformations, our team coordinates every detail with the
              discretion and precision expected by discerning clientele across
              the Gulf region.
            </p>
            <p>
              Each project begins with a private consultation, followed by
              vendor curation tailored to your aesthetic, timeline, and
              requirements—culminating in seamless, white-glove execution.
            </p>
          </div>

          <div
            className="mt-10 p-3"
            style={{ backgroundColor: "#f5f5f5", borderRadius: "16px" }}
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 15 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                    className="p-6"
                    style={{ backgroundColor: "#1e1e1e", borderRadius: "12px" }}
                  >
                    <Icon
                      size={28}
                      strokeWidth={1.5}
                      style={{ color: "#f5a623" }}
                    />
                    <h3
                      className="text-base font-bold mt-4"
                      style={{ color: "white" }}
                    >
                      {stat.title}
                    </h3>
                    <p
                      className="text-sm mt-2"
                      style={{ color: "#a0a0a0", lineHeight: 1.5 }}
                    >
                      {stat.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="lg:w-[45%] relative min-h-[400px] lg:min-h-0"
        >
          <Image
            src="https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=1200&q=80"
            alt="Bright modern kitchen with dark island, black bar stools, pendant chandelier, and marble countertops"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
            loading="lazy"
          />
        </motion.div>
      </div>
    </section>
  );
}
