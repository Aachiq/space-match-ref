import { Cpu, Crown, Headphones, ShieldCheck } from "lucide-react";

const whyValues = [
  {
    icon: Crown,
    title: "Curated Luxury Brands",
    desc: "Handpicked, premium, and verified sellers offering only the finest pieces.",
  },
  {
    icon: Cpu,
    title: "AI-Powered Experience",
    desc: "Advanced AI and augmented reality for intelligent, personalized discovery.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Trusted Payments",
    desc: "Fully protected and guaranteed transactions with every order.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support Team",
    desc: "24/7 personalized assistance whenever you need it.",
  },
];

export default function ShopWithUs() {
  return (
    <section className="py-8 md:py-12 bg-[#faf9f7] border-y border-gray-100">
      <div className="container-custom">
        <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900 text-center mb-6 md:mb-10">
          Why Shop With Us
        </h2>
        <div className="flex flex-col sm:flex-row sm:flex-nowrap items-start sm:items-center justify-between gap-8 sm:gap-4">
          {whyValues.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4">
              <Icon
                className="w-10 h-10 text-gray-700 flex-shrink-0"
                strokeWidth={1.5}
              />
              <div>
                <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                  {title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed mt-0.5">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
