import RevealWrapper from "./RevealWrapper";

const steps = [
  {
    number: "01",
    title: "Submit Request",
    description:
      "Share your vision, requirements, and budget through our detailed project form",
  },
  {
    number: "02",
    title: "Vendor Matching",
    description:
      "We carefully select and connect you with 3-5 premium vendors specializing in your needs",
  },
  {
    number: "03",
    title: "Review Proposals",
    description:
      "Compare detailed quotes, designs, and timelines from matched vendors",
  },
  {
    number: "04",
    title: "Project Execution",
    description:
      "We coordinate all vendors, manage timelines, and ensure quality delivery",
  },
];

export default function ProcessSection() {
  return (
    <section id="process" className="py-8 md:py-12 bg-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-6">
        <RevealWrapper className="text-center mb-8 md:mb-10">
          <p className="text-xs font-semibold tracking-[3px] uppercase mb-3 text-[#c9a96e]">
            OUR PROCESS
          </p>
          <h2 className="font-playfair text-3xl md:text-4xl font-semibold text-white mb-3 md:mb-4">
            How We Make It{" "}
            <span className="italic text-[#c9a96e]">Seamless</span>
          </h2>
          <p className="text-sm md:text-base max-w-xl mx-auto text-[#999]">
            From initial consultation to final installation, we manage every detail of your custom project with precision and care.
          </p>
        </RevealWrapper>

        {/* Mobile: vertical numbered list */}
        <div className="md:hidden flex flex-col gap-5 mb-6">
          {steps.map((step, i) => (
            <RevealWrapper key={step.number} delay={i * 100} className="flex items-start gap-4">
              <div className="flex-shrink-0 w-9 h-9 rounded-full border border-[#c9a96e]/50 flex items-center justify-center">
                <span className="font-playfair text-sm font-bold text-[#c9a96e]">{step.number}</span>
              </div>
              <div className="flex-1 pt-1">
                <h3 className="font-playfair text-base font-bold text-white mb-1">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
              </div>
            </RevealWrapper>
          ))}
        </div>

        {/* Desktop: horizontal layout */}
        <div className="hidden md:grid md:grid-cols-4 gap-10 md:gap-0">
          {steps.map((step, i) => (
            <RevealWrapper
              key={step.number}
              delay={i * 150}
              className="flex flex-col items-center text-center"
            >
              <div className="flex items-center w-full mb-6">
                {i > 0 && (
                  <div className="flex-1 h-px projects-process-connector" />
                )}
                {i === 0 && <div className="flex-1" />}
                <span className="font-playfair text-5xl font-bold flex-shrink-0 px-3 text-[#c9a96e] opacity-35 leading-none">
                  {step.number}
                </span>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-px projects-process-connector" />
                )}
                {i === steps.length - 1 && <div className="flex-1" />}
              </div>
              <h3 className="font-playfair text-lg font-bold text-white mb-3">
                {step.title}
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed max-w-[220px] mx-auto">
                {step.description}
              </p>
            </RevealWrapper>
          ))}
        </div>
      </div>
    </section>
  );
}
