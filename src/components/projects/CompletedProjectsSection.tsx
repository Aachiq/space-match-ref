"use client";

import Image from "next/image";
import { Users, Clock, ArrowRight } from "lucide-react";
import { useConsultationModal } from "./ConsultationModalContext";
import { trackEvent } from "@/lib/analytics";
import RevealWrapper from "./RevealWrapper";

const projects = [
  {
    badge: "Living Space",
    title: "Luxury Living Room Transformation",
    description:
      "Custom sectional sofa, Italian marble coffee table, and smart lighting system",
    vendors: 4,
    weeks: 6,
    price: "AED 150,000 – 200,000",
    tags: ["Custom Measurements", "Premium Fabrics", "Smart Integration"],
    image: "/images/projects/inspiration_section/living_room.webp",
  },
  {
    badge: "Entertainment",
    title: "Premium Home Theater Setup",
    description:
      "Complete cinema experience with reclining seats, 4K projection, and acoustic panels",
    vendors: 5,
    weeks: 8,
    price: "AED 250,000 – 350,000",
    tags: ["Acoustic Design", "Cinema Seating", "Premium Audio"],
    image: "/images/projects/inspiration_section/theatre.webp",
  },
  {
    badge: "Bedroom",
    title: "Master Bedroom Suite",
    description:
      "Bespoke bed frame, walk-in wardrobe system, and luxury linens",
    vendors: 3,
    weeks: 5,
    price: "AED 120,000 – 180,000",
    tags: ["Custom Wardrobe", "Premium Materials", "Lighting Design"],
    image: "/images/projects/inspiration_section/bedroom.webp",
  },
  {
    badge: "Kitchen",
    title: "Contemporary Kitchen Renovation",
    description:
      "Italian cabinetry, marble countertops, and integrated appliances",
    vendors: 6,
    weeks: 10,
    price: "AED 200,000 – 300,000",
    tags: ["Custom Cabinetry", "Smart Appliances", "Luxury Finishes"],
    image: "/images/projects/inspiration_section/kitchen.webp",
  },
  {
    badge: "Dining",
    title: "Elegant Dining Experience",
    description:
      "Custom dining table, designer chairs, and statement chandelier",
    vendors: 3,
    weeks: 6,
    price: "AED 80,000 – 130,000",
    tags: ["Handcrafted Table", "Designer Seating", "Ambient Lighting"],
    image: "/images/projects/inspiration_section/dining.webp",
  },
  {
    badge: "Office",
    title: "Executive Home Office",
    description:
      "Ergonomic desk setup, built-in storage, and professional lighting",
    vendors: 4,
    weeks: 4,
    price: "AED 60,000 – 100,000",
    tags: ["Ergonomic Design", "Cable Management", "Acoustic Panels"],
    image: "/images/projects/inspiration_section/office.webp",
  },
];

function ProjectCard({
  project,
  index,
}: {
  project: (typeof projects)[0];
  index: number;
}) {
  return (
    <RevealWrapper
      delay={index * 100}
      className="rounded-lg overflow-hidden flex flex-col cursor-pointer bg-white border border-[#e8e8e8]"
      onClick={() =>
        trackEvent("projects_project_card_clicked", {
          project_id: project.title.toLowerCase().replace(/\s+/g, "_"),
          project_title: project.title,
          category: project.badge,
        })
      }
    >
      <div className="relative w-full aspect-[16/10]">
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium z-10 bg-white text-[#333] shadow-sm">
          {project.badge}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-playfair text-lg font-bold mb-2 text-[#111]">
          {project.title}
        </h3>
        <p className="text-gray-500 text-sm mb-4 leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-col gap-1.5 mb-4 text-sm">
          <span className="flex items-center gap-2 text-[#666]">
            <Users size={14} className="text-[#c9a96e]" />
            {project.vendors} Vendors
          </span>
          <span className="flex items-center gap-2 text-[#666]">
            <Clock size={14} className="text-[#c9a96e]" />
            {project.weeks} weeks
          </span>
        </div>

        <div className="mb-4 h-px bg-[#eee]" />

        <div className="flex flex-wrap gap-2 mt-auto">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full text-xs border border-[#ddd] text-[#777]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </RevealWrapper>
  );
}

export default function CompletedProjectsSection() {
  const { open } = useConsultationModal();

  return (
    <section id="projects" className="py-8 md:py-12 bg-white">
      <div className="max-w-7xl mx-auto">
        <RevealWrapper className="text-center mb-8 md:mb-10 px-6">
          <p className="text-xs font-semibold tracking-[3px] uppercase mb-3 text-[#c9a96e]">
            FEATURED WORK
          </p>
          <h2 className="font-playfair text-3xl md:text-4xl font-semibold text-gray-900 mb-3 md:mb-4">
            Inspiration from{" "}
            <em className="projects-heading-italic text-[#c9a96e]">
              Completed Projects
            </em>
          </h2>
          <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
            Explore real examples of custom projects we&apos;ve coordinated,
            showcasing the seamless collaboration between multiple premium
            vendors.
          </p>
        </RevealWrapper>

        {/* Mobile: horizontal carousel */}
        <div className="md:hidden flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-4 scroll-pl-4 pb-2">
          {projects.map((project, i) => (
            <div key={project.title} className="flex-shrink-0 w-[85vw] snap-start">
              <ProjectCard project={project} index={i} />
            </div>
          ))}
        </div>

        {/* Desktop: 3-column grid */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 px-6">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>

        <RevealWrapper className="text-center mt-8 md:mt-10 px-6" delay={300}>
          <p className="text-gray-500 text-sm mb-4">
            Ready to start your own custom project?
          </p>
          <button
            onClick={() => open("completed_projects_section")}
            className="inline-flex items-center gap-2 text-sm font-semibold px-7 py-3 rounded-full transition-colors duration-300 cursor-pointer border-none bg-[#111] text-white hover:bg-[#c9a96e] hover:text-[#111]"
          >
            Submit Your Project Request
            <ArrowRight size={16} />
          </button>
        </RevealWrapper>
      </div>
    </section>
  );
}
