import { Target, Layers, Zap, Gem } from "lucide-react";
import { BENEFITS } from "@/data/interiorDesign";
import Reveal from "./Reveal";

const ICON_MAP: Record<string, React.ElementType> = {
  "fa-solid fa-bullseye": Target,
  "fa-solid fa-layer-group": Layers,
  "fa-solid fa-bolt": Zap,
  "fa-solid fa-gem": Gem,
};

export default function BenefitsSection() {
  return (
    <section className="bg-[#111111] py-[clamp(72px,8vw,112px)] px-[clamp(24px,6vw,80px)]" id="benefits">
      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-[clamp(48px,6vw,72px)] items-start max-w-[1200px] mx-auto">

        <div className="lg:sticky lg:top-[100px]">
          <Reveal
            className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#c9973e] mb-[18px] before:content-[''] before:block before:w-[26px] before:h-px before:bg-current before:flex-shrink-0"
          >
            WHY JOIN SPACEMATCH
          </Reveal>
          <Reveal
            as="h2"
            className="font-playfair text-[clamp(2.1rem,4.2vw,3.6rem)] font-light text-white leading-[1.15] mb-7 [&>em]:italic [&>em]:text-[#f1c975]"
            delay={100}
          >
            Built for designers who<br /><em>mean business.</em>
          </Reveal>
          <Reveal
            as="p"
            className="text-[0.9rem] text-[#ffffff85] leading-[1.82] max-w-[380px]"
            delay={200}
          >
            Every feature is designed to move your practice forward, not to add complexity to
            your day.
          </Reveal>
        </div>

        <div className="flex flex-col gap-3">
          {BENEFITS.map((b, i) => {
            const Icon = ICON_MAP[b.icon] ?? Target;
            return (
              <Reveal
                key={i}
                className="grid grid-cols-[52px_1fr_auto] gap-6 items-center p-6 px-7 bg-white/3 border border-[#ffffff0f] rounded-xl relative overflow-hidden cursor-default transition-all duration-[260ms] hover:bg-white/6 hover:border-[#f1c975]/20 hover:translate-x-1 group"
                delay={i * 100}
              >
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c9973e] to-[#f1c975] opacity-0 transition-opacity duration-[260ms] group-hover:opacity-100" />
                <div className="w-[52px] h-[52px] rounded-[10px] bg-[#f1c97514] border border-[#68593a] text-[#f1c975] flex items-center justify-center transition-all duration-[260ms] group-hover:bg-[#f1c975]/15 group-hover:border-[#f1c975] group-hover:scale-[1.05]">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[1rem] font-semibold text-white/95 mb-1">{b.title}</h3>
                  <p className="text-[0.85rem] text-[#ffffff85] leading-[1.7] m-0">{b.desc}</p>
                </div>
                <div className="font-playfair text-[1.3rem] text-[#f1c9753d] transition-colors duration-[260ms] group-hover:text-[#f1c975]/50">
                  {b.num}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
