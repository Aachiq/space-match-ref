"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

const categories = [
  {
    title: "Living Spaces",
    slug: "living-spaces",
    description: "Open-plan living areas designed for elegance and comfort",
    image: "/images/projects/whatCreate_section/living_space.webp",
  },
  {
    title: "Private Cinemas",
    slug: "private-cinemas",
    description: "Immersive entertainment rooms with bespoke acoustics",
    image: "/images/projects/whatCreate_section/private_cinema.webp",
  },
  {
    title: "Master Suites",
    slug: "master-suites",
    description: "Serene bedrooms crafted for ultimate relaxation",
    image: "/images/projects/whatCreate_section/bedroom.jfif",
  },
  {
    title: "Dining & Entertaining",
    slug: "dining-and-entertaining",
    description: "Sophisticated spaces for hosting and fine dining",
    image: "/images/projects/whatCreate_section/dining.webp",
  },
  {
    title: "Executive Offices",
    slug: "executive-offices",
    description: "Prestigious workspaces that command respect",
    image: "/images/projects/whatCreate_section/office.webp",
  },
  {
    title: "Complete Residences",
    slug: "complete-residences",
    description: "Full turnkey homes designed from foundation to finish",
    image: "/images/projects/whatCreate_section/complete_residence.webp",
  },
];

function CategoryCard({
  category,
  index,
}: {
  category: (typeof categories)[0];
  index: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link
        href={`/projects/${category.slug}`}
        className="block relative rounded-xl overflow-hidden cursor-pointer"
        style={{
          height: "320px",
          transform: hovered ? "scale(1.02) translateY(-4px)" : "scale(1) translateY(0)",
          boxShadow: hovered
            ? "0 20px 40px rgba(0,0,0,0.18)"
            : "0 4px 12px rgba(0,0,0,0.08)",
          transition:
            "transform 0.4s cubic-bezier(0.4,0,0.2,1), box-shadow 0.4s cubic-bezier(0.4,0,0.2,1)",
          display: "block",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() =>
          trackEvent("projects_category_selected", {
            category: category.title,
            slug: category.slug,
          })
        }
      >
        <div
          className="absolute inset-0 transition-transform duration-700"
          style={{ transform: hovered ? "scale(1.08)" : "scale(1)" }}
        >
          <Image
            src={category.image}
            alt={category.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center"
            loading="lazy"
          />
        </div>
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background: hovered
              ? "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 100%)"
              : "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 100%)",
          }}
        />
        <div className="relative z-10 h-full flex flex-col justify-end p-6">
          <h3
            className="text-xl font-bold text-white mb-2"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            {category.title}
          </h3>
          <p className="text-gray-300 text-sm mb-3">{category.description}</p>
          <span
            className="text-sm font-medium transition-all duration-300 inline-block"
            style={{
              color: "#c9a96e",
              transform: hovered ? "translateX(4px)" : "translateX(0)",
            }}
          >
            Explore &rarr;
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function CategoriesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      id="categories"
      className="py-20 md:py-28"
      style={{ backgroundColor: "#f7f7f7" }}
      ref={ref}
    >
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
            OUR EXPERTISE
          </p>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: "#111",
            }}
          >
            What We Create Together
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            From intimate private spaces to grand residences, we bring vision
            and craftsmanship to every category of interior design.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.title} category={cat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
