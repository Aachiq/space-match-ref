import Image from "next/image";
import { Shield, Users, Award, Clock } from "lucide-react";
import RevealWrapper from "./RevealWrapper";

const stats = [
  {
    icon: Shield,
    title: "Verified Vendors",
    description:
      "All our partners are carefully vetted and certified for premium quality",
  },
  {
    icon: Users,
    title: "Expert Coordination",
    description:
      "Dedicated project manager to handle all vendor communications",
  },
  {
    icon: Award,
    title: "Quality Guarantee",
    description:
      "100% satisfaction guarantee on all completed projects",
  },
  {
    icon: Clock,
    title: "Timely Delivery",
    description:
      "Strict adherence to timelines with regular progress updates",
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="bg-white">
      <div className="flex flex-col lg:flex-row">
        <RevealWrapper className="lg:w-[55%] py-20 md:py-24 px-6 md:px-12 lg:px-16 xl:px-20 flex flex-col justify-center">
          <h2 className="font-playfair text-3xl sm:text-4xl md:text-5xl font-bold mb-8 leading-tight text-[#111]">
            A Private Concierge for Your Interior Vision
          </h2>

          <div className="space-y-5 text-gray-600 leading-relaxed">
            <p>
              We are not a marketplace. We are your dedicated partner in
              creating exceptional living spaces through carefully curated
              collaboration with hand-selected artisans and premium vendors.
            </p>
            <p>
              From bespoke furniture commissions to complete villa
              transformations, our team coordinates every detail with the
              discretion and precision expected by discerning clientele across
              the Gulf region.
            </p>
            <p>
              Each project begins with a private consultation, followed by
              vendor curation tailored to your aesthetic, timeline, and
              requirements—culminating in seamless, white-glove execution.
            </p>
          </div>

          <div className="mt-10 p-3 bg-[#f5f5f5] rounded-2xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <RevealWrapper
                    key={stat.title}
                    delay={400 + i * 100}
                    className="p-6 bg-[#1e1e1e] rounded-xl"
                  >
                    <Icon size={28} strokeWidth={1.5} className="text-[#f5a623]" />
                    <h3 className="text-base font-bold mt-4 text-white">
                      {stat.title}
                    </h3>
                    <p className="text-sm mt-2 text-[#a0a0a0] leading-[1.5]">
                      {stat.description}
                    </p>
                  </RevealWrapper>
                );
              })}
            </div>
          </div>
        </RevealWrapper>

        <RevealWrapper className="lg:w-[45%] relative min-h-[400px] lg:min-h-0" delay={200}>
          <Image
            src="/images/projects-about.webp"
            alt="Luxury living room with curved sofa, city skyline view at night, warm ambient lighting"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
            loading="lazy"
          />
        </RevealWrapper>
      </div>
    </section>
  );
}
