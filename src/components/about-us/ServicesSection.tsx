import Image from "next/image";
import FramerMotion from "@/components/common/FramerMotion";
import ServiceTileLink from "./ServiceTileLink";

const services = [
  {
    title: "Furniture Curation",
    description:
      "We source and select only the finest pieces from world-renowned designers and craftsmen, ensuring every item meets our exacting standards of quality and style.",
    image: "/about/furniture_cta1.webp",
    alt: "Curated luxury furniture",
    href: "/category/all",
    cta: "Explore Collection",
  },
  {
    title: "AI Design Assistant",
    description:
      "Our proprietary AI platform analyses your space and lifestyle to deliver personalised design recommendations, shortlisting the perfect combination of products for your home.",
    image: "/about/aidesign_cta2.webp",
    alt: "AI-powered interior design",
    href: "/smart-ai-design",
    cta: "Try AI Design",
  },
  {
    title: "Custom & Bespoke",
    description:
      "For clients with a distinct vision, our bespoke service creates one-of-a-kind furniture and décor, built to your exact specifications by master craftsmen.",
    image: "/about/bespoke_cta3.webp",
    alt: "Custom bespoke furniture craftsmanship",
    href: "/projects",
    cta: "Start a Project",
  },
  {
    title: "Project Execution",
    description:
      "From concept to completion, our expert project team coordinates every stage of your interior transformation, delivering on time, on budget, and beyond expectation.",
    image: "/about/project_cta4.webp",
    alt: "Interior project execution",
    href: "/projects",
    cta: "Get in Touch",
  },
];

export default function ServicesSection() {
  return (
    <section className="py-8 md:py-12 bg-white">
      {/* Heading stays inside max-width container */}
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 md:mb-10"
        >
          <h2 className="font-playfair font-semibold text-3xl md:text-4xl text-gray-900 mb-3 md:mb-4">
            A Full Spectrum of Luxury Solutions
          </h2>
          <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
            From curated furniture to full AI-driven design, we cover every dimension of your space.
          </p>
        </FramerMotion>
      </div>

      {/* 2×2 grid full viewport width, no gaps */}
      <div className="grid grid-cols-1 sm:grid-cols-2">
          {services.map((service, index) => (
            <FramerMotion
              key={service.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              {/* Card: pop-out on hover */}
              <div className="group flex flex-col bg-white shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 h-full cursor-default">
                {/* Image */}
                <div className="relative w-full h-72 overflow-hidden flex-shrink-0">
                  <Image
                    src={service.image}
                    alt={service.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-500" />
                </div>

                {/* Text */}
                <div className="p-7 flex flex-col flex-1">
                  <h3 className="font-playfair text-xl text-gray-900 mb-2">
                    {service.title}
                  </h3>

                  {/* Animated gold line */}
                  <div
                    className="h-px w-0 group-hover:w-full mb-4 transition-[width] duration-500 ease-out"
                    style={{ backgroundColor: "#d6ac60" }}
                  />

                  {/* Description capped at 2 lines */}
                  <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 mb-5">
                    {service.description}
                  </p>

                  {/* CTA */}
                  <div className="mt-auto">
                    <ServiceTileLink
                      href={service.href}
                      serviceName={service.title}
                      className="inline-block text-center bg-[#d6ac60] text-white text-xs font-medium py-2 px-4 uppercase tracking-widest border border-[#d6ac60] hover:bg-white hover:text-[#d6ac60] transition-all duration-200"
                    >
                      {service.cta}
                    </ServiceTileLink>
                  </div>
                </div>
              </div>
            </FramerMotion>
          ))}
      </div>
    </section>
  );
}
