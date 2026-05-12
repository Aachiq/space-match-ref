"use client"

import { useCallback, useEffect, useRef, useState } from "react";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import { NAV_HEIGHT } from "@/data/interiorDesign";
import { trackEvent } from "@/lib/analytics";
import Image from "next/image";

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

    const heroRef = useRef<HTMLElement>(null);
    const [isDesktop, setIsDesktop] = useState(false);

    const cursorDotRef = useRef<HTMLDivElement>(null);
    const cursorRingRef = useRef<HTMLDivElement>(null);
    const mousePos = useRef({ x: 0, y: 0 });
    const ringPos = useRef({ x: 0, y: 0 });

    //   useEffect(() => {
    //     const onScroll = () => {
    //       if (heroRef.current) {
    //         const heroBottom = heroRef.current.getBoundingClientRect().bottom;
    //         setStickyVisible(heroBottom < 0);
    //       }
    //     };
    //     window.addEventListener("scroll", onScroll, { passive: true });
    //     return () => window.removeEventListener("scroll", onScroll);
    //   }, []);


    useEffect(() => {
        const touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
        setIsDesktop(!touch);
    }, []);

    useEffect(() => {
        const els = document.querySelectorAll("[data-reveal]");
        const obs = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        const el = e.target as HTMLElement;
                        const delay = el.getAttribute("data-delay") || "0";
                        el.style.transitionDelay = `${delay}s`;
                        el.classList.add(s.revealVisible);
                        obs.unobserve(el);
                    }
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
        );
        els.forEach((el) => obs.observe(el));
        return () => obs.disconnect();
    }, []);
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

    useEffect(() => {
        if (!isDesktop) return;

        const dot = cursorDotRef.current;
        const ring = cursorRingRef.current;
        if (!dot || !ring) return;

        const onMove = (e: MouseEvent) => {
            mousePos.current = { x: e.clientX, y: e.clientY };
            dot.style.left = `${e.clientX - 3.5}px`;
            dot.style.top = `${e.clientY - 3.5}px`;
        };
        const onDown = () => dot.classList.add(s.cursorDotClick);
        const onUp = () => dot.classList.remove(s.cursorDotClick);
        const hoverSel = "a, button, [role='button'], input, select, textarea, label, [data-card]";
        const onOver = (e: MouseEvent) => {
            if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.add(s.cursorRingHover);
        };
        const onOut = (e: MouseEvent) => {
            if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.remove(s.cursorRingHover);
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mousedown", onDown);
        window.addEventListener("mouseup", onUp);
        document.addEventListener("mouseover", onOver);
        document.addEventListener("mouseout", onOut);

        let raf: number;
        const lerp = () => {
            ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.12;
            ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.12;
            ring.style.left = `${ringPos.current.x - 16}px`;
            ring.style.top = `${ringPos.current.y - 16}px`;
            raf = requestAnimationFrame(lerp);
        };
        raf = requestAnimationFrame(lerp);

        return () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mousedown", onDown);
            window.removeEventListener("mouseup", onUp);
            document.removeEventListener("mouseover", onOver);
            document.removeEventListener("mouseout", onOut);
            cancelAnimationFrame(raf);
        };
    }, [isDesktop]);



    return (
        <section className={s.hero} ref={heroRef} id="hero">
            {/* <div
                className={s.heroBg}
                style={{
                    backgroundImage:
                        "url('/images/interiorDesign/hero_img.webp')",
                }}
            /> */}
            <Image
                src="/images/interiorDesign/hero_img.webp"
                alt="Luxury interior design"
                fill
                priority
                loading="eager"
                fetchPriority="high"
                sizes="100vw"
                // className={s.heoBgImage}
            />

            <div className={s.heroOverlay} />
            <div className={s.heroContent}>
                <div className={s.heroEyebrow} data-reveal>
                    <span className={s.heroDot} />
                    FOR INTERIOR DESIGNERS · UAE
                </div>
                <h1 className={s.heroTitle} data-reveal data-delay="0.15">
                    Your talent deserves<br />the <em>right audience.</em>
                </h1>
                <p className={s.heroSub} data-reveal data-delay="0.3">
                    SpaceMatch connects elite designers with high-intent UAE clients, giving your practice
                    the visibility and infrastructure it deserves.
                </p>
                <div className={s.heroBtns} data-reveal data-delay="0.45">
                    <button className={s.btnPrimary} onClick={() => scrollTo(scrollValue1)}>
                        Join as a Designer →
                    </button>
                    <button className={s.btnOutline} onClick={() => scrollTo(scrollValue2)}>
                        Explore Platform
                    </button>
                </div>
            </div>
        </section>
    )
}
