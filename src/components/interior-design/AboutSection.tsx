"use client";
import Image from "next/image";
import { ShieldCheck, Award, TrendingUp, Percent } from "lucide-react";
import AboutAction from "./AboutAction";
import { motion } from "framer-motion";

const ABOUT_CARDS = [
  { Icon: Award, title: "Curated Positioning", desc: "Displayed alongside UAE's finest furniture brands" },
  { Icon: TrendingUp, title: "Business-First Design", desc: "Built for lead generation, not just exposure" },
  { Icon: Percent, title: "Low Commission", desc: "Competitive rates that respect your work" },
];

export default function AboutSection() {
  return (
    <section className="bg-white py-[clamp(72px,8vw,112px)] px-[clamp(24px,6vw,80px)]" id="about">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[72px] items-center max-w-[1200px] mx-auto">

        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -36px 0px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative h-[500px] max-h-[500px] rounded-[14px] overflow-hidden group">
            <Image
              src="/images/interiorDesign/about.webp"
              alt="Luxury interior"
              fill
              priority
              loading="eager"
              sizes="(max-width: 768px) 100vw, 564px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute bottom-5 left-5 flex items-center gap-2 bg-black/82 backdrop-blur-md border border-[#f1c975]/30 rounded-full px-4 py-2 text-[0.65rem] font-semibold tracking-[0.12em] text-[#f1c975] uppercase">
              <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED UAE PLATFORM
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-40 rounded-lg border-[3px] border-white shadow-[0_8px_32px_rgba(17,17,46,0.25)] overflow-hidden hidden md:block">
            <Image
              src="/images/interiorDesign/about2.webp"
              alt="Interior detail"
              width={154}
              height={87}
              priority
              loading="eager"
              className="w-full block"
            />
          </div>
        </motion.div>

        <div className="max-w-[540px]">
          <motion.div
            className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#c9973e] mb-[18px] before:content-[''] before:block before:w-[26px] before:h-px before:bg-current before:flex-shrink-0"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            THE PLATFORM
          </motion.div>
          <motion.h2
            className="font-playfair text-[clamp(2.1rem,4.2vw,3.6rem)] font-light text-[#0d0d0d] leading-[1.15] mb-7 [&>em]:italic [&>em]:text-[#c9973e]"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            More than a marketplace.<br /><em>A growth engine.</em>
          </motion.h2>
          <motion.p
            className="font-playfair text-[1.1rem] font-light leading-[1.72] text-[#1a1a2e] mb-4"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            SpaceMatch is the UAE&apos;s first curated platform built to convert interior design
            talent into a scalable, lead-generating business.
          </motion.p>
          <motion.p
            className="text-[0.92rem] leading-[1.88] text-[#3d3d55] mb-7"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            We connect your practice with property owners, developers, and luxury homeowners who
            are actively investing, not just browsing.
          </motion.p>
          <motion.div
            className="flex flex-col gap-3.5 mb-4"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {ABOUT_CARDS.map(({ Icon, title, desc }, i) => (
              <div
                key={i}
                className="flex items-start gap-4 bg-[#f8f6f2] border border-black/8 rounded-lg p-5 cursor-default transition-all duration-[260ms] hover:bg-white hover:border-[#c9973e] hover:shadow-[0_4px_20px_rgba(241,201,117,0.15)] group"
              >
                <div className="w-[42px] h-[42px] rounded-lg bg-[#0d0d0d] text-[#f1c975] flex items-center justify-center flex-shrink-0 transition-transform duration-[260ms] group-hover:scale-[1.06]">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[0.88rem] font-semibold text-[#1a1a2e] mb-1">{title}</h4>
                  <p className="text-[0.8rem] text-[#7a7a94] leading-[1.5] m-0">{desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <AboutAction scrollAction="apply" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
