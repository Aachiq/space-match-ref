"use client"
import { MARQUEE_ITEMS } from "@/data/interiorDesign";
import { trackEvent } from "@/lib/analytics";

export default function MarqueSection() {
  return (
    <>
      <style>{`
        @keyframes marqueeRun {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .marquee-track { animation: marqueeRun 30s linear infinite; }
        .marquee-wrap:hover .marquee-track { animation-play-state: paused; }
      `}</style>
      <div className="marquee-wrap bg-[#f1c975] border-t border-b border-[#c9973e] py-[11px] overflow-hidden">
        <div className="marquee-track flex whitespace-nowrap w-max">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.14em] uppercase text-[#0d0d0d] px-8 cursor-pointer"
              role="button"
              tabIndex={0}
              onClick={() => trackEvent("designer_marquee_clicked", { item_label: item })}
            >
              {item} <span className="text-[#c9973e] text-[0.8rem]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
