"use client";

import { useConsultationModal } from "./ConsultationModalContext";
import { usePartnerModal } from "./PartnerModalContext";
import RevealWrapper from "./RevealWrapper";

const primaryBtn =
  "inline-block px-8 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer border-none bg-white text-[#111] hover:bg-[#c9a96e] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(201,169,110,0.3)]";

const outlineBtn =
  "inline-block px-8 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer bg-transparent text-white border border-white/40 hover:border-[#c9a96e] hover:text-[#c9a96e] hover:-translate-y-0.5";

function CTAButtons() {
  const { open: openConsultation } = useConsultationModal();
  const { open: openPartner } = usePartnerModal();
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
      <button onClick={() => openConsultation("cta_section")} className={primaryBtn}>
        Start Your Project
      </button>
      <button onClick={() => openPartner("cta_section")} className={outlineBtn}>
        Become a Partner
      </button>
    </div>
  );
}

export default function CTASection() {
  return (
    <section
      id="cta"
      className="py-20 md:py-28 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #1a1510 0%, #111 40%, #1a1510 100%)" }}
    >
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, rgba(201,169,110,0.15) 0%, transparent 70%)" }}
      />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <RevealWrapper>
          <h2 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to <span className="text-[#c9a96e]">Begin?</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
            Ready to Get Started? Whether you're looking to create your ideal space or collaborate with us as a partner, we provide tailored solutions designed to meet your vision and ambitions.
          </p>
          <CTAButtons />
        </RevealWrapper>
      </div>
    </section>
  );
}
