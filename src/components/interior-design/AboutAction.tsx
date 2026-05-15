"use client";
import { scrollTo } from "./HeroInteriorDesign";

export default function AboutAction({ scrollAction }: { scrollAction: string }) {
    return (
        <button
            className="bg-[#0d0d0d] text-white border-0 rounded text-[0.9rem] font-medium px-7 py-3.5 cursor-pointer mt-7 transition-all duration-[260ms] hover:bg-[#1a1a1a] hover:-translate-y-0.5"
            onClick={() => scrollTo(scrollAction)}
        >
            Start Your Application →
        </button>
    );
}
