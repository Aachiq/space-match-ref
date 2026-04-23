"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const testimonials = [
  {
    name: "Sarah Mansouri",
    location: "Dubai Marina",
    project: "COMPLETE VILLA FURNISHING",
    quote:
      "Exceptional service from start to finish. They coordinated 8 different vendors seamlessly, and our villa looks absolutely stunning. The attention to detail was remarkable.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80",
  },
  {
    name: "Mohammed Al-Hashimi",
    location: "Palm Jumeirah",
    project: "HOME THEATER INSTALLATION",
    quote:
      "The project management was flawless. They matched us with premium vendors for audio, seating, and lighting. The result exceeded our expectations.",
    image:
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&q=80",
  },
  {
    name: "Layla Rahman",
    location: "Abu Dhabi",
    project: "PENTHOUSE RENOVATION",
    quote:
      "Working with multiple vendors used to be stressful, but they made it effortless. Every piece arrived on time and the quality was impeccable.",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80",
  },
];

function TestimonialCard({
  testimonial,
  index,
  cardRef,
}: {
  testimonial: (typeof testimonials)[0];
  index: number;
  cardRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      className="bg-white rounded-lg overflow-hidden flex flex-col snap-center shrink-0 w-[85%] sm:w-auto"
      style={{
        border: "1px solid #e8e8e8",
        padding: "24px",
      }}
    >
      <div className="flex gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={16} fill="#f5a623" color="#f5a623" />
        ))}
      </div>

      <p
        className="text-sm leading-relaxed mb-5 italic"
        style={{ color: "#444" }}
      >
        &ldquo;{testimonial.quote}&rdquo;
      </p>

      <div className="relative w-full mb-5" style={{ aspectRatio: "16/10" }}>
        <Image
          src={testimonial.image}
          alt={`Project by ${testimonial.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
          loading="lazy"
        />
      </div>

      <div
        className="mb-4"
        style={{ height: "1px", backgroundColor: "#e8e8e8" }}
      />

      <div>
        <p className="font-bold text-sm" style={{ color: "#222" }}>
          {testimonial.name}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "#999" }}>
          {testimonial.location}
        </p>
        <p
          className="mt-2"
          style={{
            color: "#f5a623",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {testimonial.project}
        </p>
      </div>
    </motion.div>
  );
}

export default function TestimonialsSection() {
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const navigate = (direction: "prev" | "next") => {
    const nextIndex =
      direction === "next"
        ? (activeIndex + 1) % testimonials.length
        : (activeIndex - 1 + testimonials.length) % testimonials.length;
    setActiveIndex(nextIndex);
    trackEvent("projects_testimonial_navigated", {
      direction,
      index: nextIndex,
    });
    cardRefs.current[nextIndex]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  const jumpTo = (nextIndex: number) => {
    if (nextIndex === activeIndex) return;
    const direction = nextIndex > activeIndex ? "next" : "prev";
    setActiveIndex(nextIndex);
    trackEvent("projects_testimonial_navigated", {
      direction,
      index: nextIndex,
    });
    cardRefs.current[nextIndex]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <section
      id="testimonials"
      style={{ backgroundColor: "#f5f5f5", padding: "60px 40px" }}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <p
            className="text-xs font-semibold tracking-[3px] uppercase mb-4"
            style={{ color: "#c9a96e" }}
          >
            CLIENT STORIES
          </p>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold"
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: "#222",
            }}
          >
            Trusted by <span style={{ color: "#c9a96e" }}>Discerning</span>{" "}
            Clients
          </h2>
          <p className="text-base mt-4 max-w-2xl mx-auto" style={{ color: "#777" }}>
            Hear from clients who have transformed their spaces with our curated vendor network
          </p>
        </motion.div>

        <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-3 md:overflow-visible pb-4 md:pb-0">
          {testimonials.map((t, i) => (
            <TestimonialCard
              key={t.name}
              testimonial={t}
              index={i}
              cardRef={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => navigate("prev")}
            className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center transition-colors hover:border-gray-400"
          >
            <ChevronLeft size={18} style={{ color: "#444" }} />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to testimonial ${i + 1}`}
                onClick={() => jumpTo(i)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === activeIndex ? 24 : 8,
                  backgroundColor: i === activeIndex ? "#c9a96e" : "#d1d1d1",
                }}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => navigate("next")}
            className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center transition-colors hover:border-gray-400"
          >
            <ChevronRight size={18} style={{ color: "#444" }} />
          </button>
        </div>
      </div>
    </section>
  );
}
