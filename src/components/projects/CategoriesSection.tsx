"use client";

import Image from "next/image";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import RevealWrapper from "./RevealWrapper";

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
    image: "/images/projects/whatCreate_section/bedroom.webp",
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
  return (
    <Link
      href={`/projects/${category.slug}`}
      onClick={() => trackEvent("projects_category_selected", { category: category.title })}
    >
      <RevealWrapper
        delay={index * 100}
        className="group relative rounded-xl overflow-hidden cursor-pointer projects-category-card h-[320px]"
      >
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.08]">
          <Image
            src={category.image}
            alt={category.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            loading="lazy"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/0 group-hover:from-black/85 group-hover:to-black/40 transition-all duration-500" />
        <div className="relative z-10 h-full flex flex-col justify-end p-6">
          <h3 className="font-playfair text-xl font-bold text-white mb-2">
            {category.title}
          </h3>
          <p className="text-gray-300 text-sm mb-3">{category.description}</p>
          <span className="text-sm font-medium inline-block transition-transform duration-300 group-hover:translate-x-1 text-[#c9a96e]">
            Explore &rarr;
          </span>
        </div>
      </RevealWrapper>
    </Link>
  );
}

export default function CategoriesSection() {
  return (
    <section
      id="categories"
      className="py-8 md:py-12 bg-[#f7f7f7]"
    >
      <div className="max-w-7xl mx-auto">
        <RevealWrapper className="text-center mb-8 md:mb-10 px-6">
          <p className="text-xs font-semibold tracking-[3px] uppercase mb-3 text-[#c9a96e]">
            OUR EXPERTISE
          </p>
          <h2 className="font-playfair text-3xl md:text-4xl font-semibold text-gray-900 mb-3 md:mb-4">
            What We Create Together
          </h2>
          <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
            From intimate private spaces to grand residences, we bring vision
            and craftsmanship to every category of interior design.
          </p>
        </RevealWrapper>

        {/* Mobile: horizontal scroll carousel */}
        <div className="md:hidden flex gap-4 overflow-x-auto px-4 pb-4 snap-x snap-mandatory scrollbar-hide scroll-pl-4">
          {categories.map((cat, i) => (
            <div key={cat.title} className="flex-shrink-0 w-[72vw] snap-start">
              <CategoryCard category={cat} index={i} />
            </div>
          ))}
        </div>

        {/* Desktop: grid */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 px-6">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.title} category={cat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
