"use client"

import { useEffect } from "react";
import { NAV_HEIGHT } from "@/data/interiorDesign";
import { trackEvent } from "@/lib/analytics";
import Image from "next/image";
import { motion } from "framer-motion";

interface IHeroInteriorDesignProps {
    scrollValue1: string;
    scrollValue2: string;
}

export const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;
        window.scrollTo({ top, behavior: "smooth" });
    }
    trackEvent("designer_section_cta_clicked", { target_section: id });
};

export default function HeroInteriorDesign({ scrollValue1, scrollValue2 }: IHeroInteriorDesignProps) {

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
            if (!anchor) return;
            const hash = anchor.getAttribute("href");
            if (!hash || hash === "#") return;
            e.preventDefault();
            const id = hash.slice(1);
            const el = document.getElementById(id);
            if (el) {
                const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;
                window.scrollTo({ top, behavior: "smooth" });
            }
        };
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);

    return (
        <>
            <style>{`
                @keyframes kzoom {
                    from { transform: scale(1.07); }
                    to   { transform: scale(1); }
                }
                @keyframes heroPulse {
                    0%, 100% { opacity: 1; }
                    50%       { opacity: 0.35; }
                }
                @keyframes scrollLine {
                    0%, 100% { opacity: 0.4; transform: scaleY(1); }
                    50%       { opacity: 1; transform: scaleY(1.2); }
                }
                .hero-bg-zoom { animation: kzoom 14s ease-out forwards; }
                .hero-dot-pulse { animation: heroPulse 2s ease-in-out infinite; }
                .scroll-line-anim { animation: scrollLine 2s ease-in-out infinite; }
            `}</style>
            <section className="relative h-[100svh] min-h-[600px] flex items-center justify-center pb-[10vh] bg-[#0d0d0d] overflow-hidden" id="hero">
                <div className="absolute inset-0 hero-bg-zoom">
                    <Image
                        src="/images/interiorDesign/hero_img.webp"
                        alt="Luxury interior design"
                        fill
                        priority
                        loading="eager"
                        fetchPriority="high"
                        sizes="100vw"
                        className="object-cover"
                    />
                </div>
                {/* overlay */}
                <div className="absolute inset-0 z-[1] bg-[linear-gradient(105deg,rgba(0,0,0,.92)_0%,rgba(0,0,0,.72)_52%,rgba(0,0,0,.38)_100%)]" />

                <div className="relative z-10 text-center max-w-[1100px] px-6">
                    <motion.div
                        className="inline-flex items-center gap-2.5 text-[0.65rem] font-bold tracking-[0.22em] uppercase text-[#f1c975] mb-7"
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#f1c975] hero-dot-pulse " />
                        FOR INTERIOR DESIGNERS · UAE
                    </motion.div>
                    <motion.h1
                        className="font-playfair text-[clamp(2.4rem,5.8vw,5.4rem)] font-light text-white leading-[1.15] mb-6 [&>em]:italic [&>em]:text-[#f1c975]"
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    >
                        Your talent deserves<br />the <em>right audience.</em>
                    </motion.h1>
                    <motion.p
                        className="text-[clamp(1.08rem,1.9vw,1.09rem)] text-[#ffffff9e] max-w-[560px] mx-auto mb-9 leading-[1.7]"
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                        SpaceMatch connects elite designers with high-intent UAE clients, giving your practice
                        the visibility and infrastructure it deserves.
                    </motion.p>
                    <motion.div
                        className="flex gap-4 justify-center flex-wrap"
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <button
                            className="bg-[#f1c975] text-[#0d0d0d] border-0 rounded text-[0.9rem] font-semibold px-8 py-[15px] cursor-pointer transition-all duration-[260ms] hover:bg-[#f7dda0] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(241,201,117,0.38)]"
                            onClick={() => scrollTo(scrollValue1)}
                        >
                            Join as a Designer →
                        </button>
                        <button
                            className="bg-transparent text-white border border-[#ffffff52] rounded text-[0.9rem] font-medium px-8 py-[15px] cursor-pointer transition-all duration-[260ms] hover:bg-white/7 hover:border-white/60 hover:-translate-y-0.5"
                            onClick={() => scrollTo(scrollValue2)}
                        >
                            Explore Platform
                        </button>
                    </motion.div>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
                    <div className="w-px h-10 bg-gradient-to-b from-[#f1c975] to-transparent scroll-line-anim" />
                    <span className="text-[0.55rem] tracking-[0.22em] text-white/40 uppercase">Scroll</span>
                </div>
            </section>
        </>
    );
}
