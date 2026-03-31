import Image from "next/image";
import Link from "next/link";
import FramerMotion from "@/components/common/FramerMotion";

const services = [
  {
    title: "Furniture Curation",
    description:
      "We source and select only the finest pieces from world-renowned designers and craftsmen, ensuring every item meets our exacting standards of quality and style.",
    image:
      "https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
    alt: "Curated luxury furniture",
    href: "/category/all",
    cta: "Explore Collection",
  },
  {
    title: "AI Design Assistant",
    description:
      "Our proprietary AI platform analyses your space and lifestyle to deliver personalised design recommendations, shortlisting the perfect combination of products for your home.",
    image:
      "https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
    alt: "AI-powered interior design",
    href: "/designer-room-styles",
    cta: "Try AI Design",
  },
  {
    title: "Custom & Bespoke",
    description:
      "For clients with a distinct vision, our bespoke service creates one-of-a-kind furniture and décor, built to your exact specifications by master craftsmen.",
    image:
      "https://images.pexels.com/photos/4050437/pexels-photo-4050437.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
    alt: "Custom bespoke furniture craftsmanship",
    href: "/custom-projects",
    cta: "Start a Project",
  },
  {
    title: "Project Execution",
    description:
      "From concept to completion, our expert project team coordinates every stage of your interior transformation, delivering on time, on budget, and beyond expectation.",
    image:
      "https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
    alt: "Interior project execution",
    href: "/custom-projects",
    cta: "Get in Touch",
  },
];

export default function ServicesSection() {
  return (
    <section className="py-24 bg-white">
      {/* Heading stays inside max-width container */}
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-3xl md:text-4xl text-gray-900">
            A Full Spectrum of Luxury Solutions
          </h2>
        </FramerMotion>
      </div>

      {/* 2×2 grid — container-custom for padding, 2 cols on sm+ */}
      <div className="container-custom">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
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
                    <Link
                      href={service.href}
                      className="inline-block text-xs uppercase tracking-[0.2em] font-sans text-[#d6ac60] border-b border-transparent hover:border-[#d6ac60] pb-0.5 transition-colors duration-200"
                    >
                      {service.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </FramerMotion>
          ))}
        </div>
      </div>
    </section>
  );
}
