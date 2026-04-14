"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { Users, Clock, DollarSign, ArrowRight } from "lucide-react";
import { useConsultationModal } from "./ConsultationModalContext";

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
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80",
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
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80",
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
    image:
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&q=80",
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
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80",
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
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=80",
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
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80",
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="rounded-lg overflow-hidden flex flex-col"
      style={{
        backgroundColor: "white",
        border: "1px solid #e8e8e8",
      }}
    >
      <div className="relative w-full" style={{ aspectRatio: "16/10" }}>
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          loading="lazy"
        />
        <span
          className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium z-10"
          style={{
            backgroundColor: "white",
            color: "#333",
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}
        >
          {project.badge}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3
          className="text-lg font-bold mb-2"
          style={{
            fontFamily: "var(--font-playfair), serif",
            color: "#111",
          }}
        >
          {project.title}
        </h3>
        <p className="text-gray-500 text-sm mb-4 leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-col gap-1.5 mb-4 text-sm">
          <span className="flex items-center gap-2" style={{ color: "#666" }}>
            <Users size={14} style={{ color: "#c9a96e" }} />
            {project.vendors} Vendors
          </span>
          <span className="flex items-center gap-2" style={{ color: "#666" }}>
            <Clock size={14} style={{ color: "#c9a96e" }} />
            {project.weeks} weeks
          </span>
          <span className="flex items-center gap-2" style={{ color: "#666" }}>
            <DollarSign size={14} style={{ color: "#c9a96e" }} />
            {project.price}
          </span>
        </div>

        <div
          className="mb-4"
          style={{ height: "1px", backgroundColor: "#eee" }}
        />

        <div className="flex flex-wrap gap-2 mt-auto">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full text-xs"
              style={{
                border: "1px solid #ddd",
                color: "#777",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function CompletedProjectsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const { open } = useConsultationModal();

  return (
    <section id="projects" className="py-20 md:py-28 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <p
            className="text-xs font-semibold tracking-[3px] uppercase mb-4"
            style={{ color: "#c9a96e" }}
          >
            FEATURED WORK
          </p>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: "#111",
            }}
          >
            Inspiration from{" "}
            <em
              className="projects-heading-italic"
              style={{ color: "#c9a96e" }}
            >
              Completed Projects
            </em>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Explore real examples of custom projects we&apos;ve coordinated,
            showcasing the seamless collaboration between multiple premium
            vendors.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-14"
        >
          <p className="text-gray-500 text-sm mb-4">
            Ready to start your own custom project?
          </p>
          <button
            onClick={open}
            className="inline-flex items-center gap-2 text-sm font-semibold px-7 py-3 rounded-full transition-all duration-300 cursor-pointer border-none"
            style={{ backgroundColor: "#111", color: "white" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#c9a96e";
              e.currentTarget.style.color = "#111";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#111";
              e.currentTarget.style.color = "white";
            }}
          >
            Submit Your Project Request
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
