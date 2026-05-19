"use client";

import { useConsultationModal } from "./ConsultationModalContext";
import RevealWrapper from "./RevealWrapper";

export default function CTASection() {
  const { open } = useConsultationModal();

  return (
    <section
      id="cta"
      className="py-20 md:py-28 relative overflow-hidden projects-cta-bg"
    >
      <div className="absolute inset-0 opacity-30 projects-cta-radial" />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <RevealWrapper>
          <h2 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to <span className="text-[#c9a96e]">Begin?</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
            Schedule a private consultation to discuss your vision. Our team
            will curate a bespoke proposal tailored to your requirements.
          </p>
          <button
            onClick={() => open("cta_section")}
            className="px-10 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer border-none bg-white text-[#111] hover:bg-[#c9a96e] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(201,169,110,0.3)]"
          >
            Book a Consultation
          </button>
        </RevealWrapper>
      </div>
    </section>
  );
}
