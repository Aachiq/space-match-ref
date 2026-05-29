"use client"
import { useCallback, useRef } from "react";
import { scrollTo } from "./HeroInteriorDesign";
import Image from "next/image";
import { Images, ListChecks, Tag, Send, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const FEATURES = [
  { Icon: Images, title: "Portfolio Gallery", desc: "High-resolution imagery in a clean, editorial format" },
  { Icon: ListChecks, title: "Services & Specialties", desc: "Residential, commercial, hospitality, FF&E" },
  { Icon: Tag, title: "Transparent Pricing", desc: "Set expectations upfront. Attract clients who match your value" },
  { Icon: Send, title: "Direct Inquiry System", desc: "Clients reach you through an integrated contact form" },
  { Icon: CheckCircle2, title: "Verified Badge", desc: "A trust signal that sets you apart in a competitive market" },
];

export default function ProfileSection({ scrollValue }: { scrollValue: string }) {
  const profileCardRef = useRef<HTMLDivElement>(null);

  const onProfileMouseMove = useCallback((e: React.MouseEvent) => {
    if (!profileCardRef.current) return;
    if (
      typeof window !== "undefined" &&
      (!window.matchMedia("(pointer: fine)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const rect = profileCardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    profileCardRef.current.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 4}deg)`;
  }, []);

  const onProfileMouseLeave = useCallback(() => {
    if (profileCardRef.current) {
      profileCardRef.current.style.transform = "rotateY(-4deg) rotateX(1.5deg)";
    }
  }, []);

  return (
    <section className="bg-[#f8f6f2] py-[clamp(72px,8vw,112px)] px-[clamp(24px,6vw,80px)]" id="profile">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[72px] items-center max-w-[1200px] mx-auto">

        <div className="max-w-[480px]">
          <motion.div
            className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#c9973e] mb-[18px] before:content-[''] before:block before:w-[26px] before:h-px before:bg-current before:flex-shrink-0"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            YOUR DIGITAL IDENTITY
          </motion.div>
          <motion.h2
            className="font-playfair text-[clamp(2.1rem,4.2vw,3.6rem)] font-light text-[#0d0d0d] leading-[1.15] mb-7 [&>em]:italic [&>em]:text-[#c9973e]"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            A profile that<br /><em>works for you.</em>
          </motion.h2>
          <motion.p
            className="font-playfair text-[1.08rem] font-light text-[#1a1a2e] leading-[1.72] mb-7"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            Every approved designer receives a fully dedicated page, always live, built to
            convert visitors into qualified inquiries.
          </motion.p>
          <div className="flex flex-col">
            {FEATURES.map(({ Icon, title, desc }, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-3.5 py-3.5 border-b border-black/8 cursor-default transition-all duration-[260ms] hover:pl-2 group"
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -36px 0px" }}
                transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="w-[34px] h-[34px] rounded-[7px] bg-[#0d0d0d] text-[#f1c975] flex items-center justify-center flex-shrink-0 transition-transform duration-[260ms] group-hover:scale-[1.06]">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[0.88rem] font-semibold text-[#0d0d0d] mb-0.5">{title}</h4>
                  <p className="text-[0.8rem] text-[#7a7a94] m-0 leading-[1.5]">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          className="[perspective:1100px]"
          style={{ perspective: "1100px" }}
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -36px 0px" }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={onProfileMouseMove}
          onMouseLeave={onProfileMouseLeave}
        >
          <div
            ref={profileCardRef}
            className="bg-white rounded-[14px] shadow-[0_24px_72px_rgba(0,0,0,0.16)] border border-black/8 overflow-hidden will-change-transform transition-transform duration-500"
            style={{ transform: "rotateY(-4deg) rotateX(1.5deg)" }}
          >
            <div className="flex items-center gap-1.5 bg-[#f0f0f0] px-3.5 py-2.5">
              <span className="w-3 h-3 rounded-full inline-block" style={{ background: "#ff5f57" }} />
              <span className="w-3 h-3 rounded-full inline-block" style={{ background: "#febc2e" }} />
              <span className="w-3 h-3 rounded-full inline-block" style={{ background: "#28c840" }} />
              <span className="ml-2.5 text-[0.65rem] text-[#7a7a94] bg-white rounded px-2 py-0.5">
                spacematch.ae/designers/layla-studio
              </span>
            </div>

            <div className="relative h-[150px]">
              <Image
                src="/images/interiorDesign/living.webp"
                alt="Designer cover"
                fill
                className="object-cover"
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 561px"
              />
              <div className="absolute bottom-2.5 left-3 bg-black/80 text-[#f1c975] text-[0.6rem] font-semibold tracking-[0.1em] px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3" /> VERIFIED DESIGNER
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-3">
              <div className="w-[42px] h-[42px] rounded-full border-2 border-[#f1c975] overflow-hidden flex-shrink-0">
                <Image
                  src="/images/interiorDesign/avatar.webp"
                  alt="Layla Al Mansouri"
                  width={42}
                  height={42}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h4 className="font-playfair text-[0.9rem] text-[#1a1a2e] mb-0.5">Layla Al Mansouri</h4>
                <span className="text-[0.72rem] text-[#7a7a94]">Al Mansouri Studio · Dubai</span>
              </div>
              <button
                className="bg-[#f1c975] text-[#0d0d0d] border-0 rounded text-[0.72rem] font-semibold px-3.5 py-1.5 cursor-pointer transition-colors duration-[260ms] hover:bg-[#f7dda0]"
                onClick={() => scrollTo(scrollValue)}
              >
                Inquire
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 px-3.5 pb-2.5">
              {["Residential", "Hospitality", "FF&E", "Luxury Fit-Out"].map((t) => (
                <span key={t} className="bg-[#f8f6f2] text-[#3d3d55] text-[0.62rem] px-2 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-0.5 px-3.5 pb-3.5">
              {[
                "/images/interiorDesign/gallery1.webp",
                "/images/interiorDesign/gallery2.webp",
                "/images/interiorDesign/gallery3.webp",
                "/images/interiorDesign/gallery4.webp",
              ].map((src, i) => (
                <Image
                  key={i}
                  src={src}
                  width={129}
                  height={72}
                  alt={`Gallery ${i + 1}`}
                  className="h-[72px] w-full object-cover rounded transition-transform duration-300 hover:scale-[1.06]"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
