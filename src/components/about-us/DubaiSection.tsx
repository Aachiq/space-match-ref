import Image from "next/image";
import { Palette, Cpu, HeartHandshake } from "lucide-react";
import FramerMotion from "@/components/common/FramerMotion";

const pillars = [
  {
    title: "Design Excellence",
    description:
      "We partner with the region's finest designers to deliver interiors that define contemporary luxury.",
    Icon: Palette,
  },
  {
    title: "Innovation at Scale",
    description:
      "Technology-driven processes and AI tools let us execute large-scale projects with precision.",
    Icon: Cpu,
  },
  {
    title: "Client-Centric Service",
    description:
      "Our personalised approach puts your vision at the centre of every decision we make.",
    Icon: HeartHandshake,
  },
];

export default function DubaiSection() {
  return (
    <section className="py-24 bg-[#F8F5F2]">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT */}
          <FramerMotion
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="font-playfair font-bold text-3xl md:text-4xl text-gray-900 leading-snug mb-10">
              Rooted in Dubai, Serving a Design-Driven Market
            </h2>

            <ul className="space-y-6">
              {pillars.map(({ title, description, Icon }) => (
                <li key={title} className="flex items-start gap-4">
                  <span
                    className="mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#d6ac60" }}
                  >
                    <Icon className="w-4 h-4 text-white" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="font-medium text-gray-900 mb-1">{title}</p>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </FramerMotion>

          {/* RIGHT — Dubai skyline */}
          <FramerMotion
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative w-full h-80 md:h-[28rem] overflow-hidden"
          >
            <Image
              src="https://images.pexels.com/photos/3214972/pexels-photo-3214972.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800"
              alt="Dubai skyline — Spacematch home market"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </FramerMotion>
        </div>
      </div>
    </section>
  );
}
