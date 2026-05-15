"use client";
import { scrollTo } from "./HeroInteriorDesign";

interface IHeroActionsInteriorDesignProps {
    scrollValue1: string;
    scrollValue2: string;
}

export default function HeroActions({ scrollValue1, scrollValue2 }: IHeroActionsInteriorDesignProps) {
    return (
        <div className="flex gap-4 justify-center flex-wrap">
            <button
                className="bg-[#f1c975] text-[#0d0d0d] border-0 rounded text-[0.9rem] font-semibold px-8 py-[15px] cursor-pointer transition-all duration-[260ms] hover:bg-[#f7dda0] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(241,201,117,0.38)]"
                onClick={() => scrollTo(scrollValue1)}
            >
                Join as a Designer →
            </button>
            <button
                className="bg-transparent text-white border border-white/32 rounded text-[0.9rem] font-medium px-8 py-[15px] cursor-pointer transition-all duration-[260ms] hover:bg-white/7 hover:border-white/60 hover:-translate-y-0.5"
                onClick={() => scrollTo(scrollValue2)}
            >
                Explore Platform
            </button>
        </div>
    );
}
