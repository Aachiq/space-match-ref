"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Blog } from "@/data/blogs";
import BlogCard from "./BlogCard";

interface FeaturedSliderProps {
  blogs: Blog[];
}

export default function FeaturedSlider({ blogs }: FeaturedSliderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const card = scrollRef.current.querySelector("article");
    const cardW = card ? card.offsetWidth + 24 : 340;
    scrollRef.current.scrollBy({ left: dir === "left" ? -cardW : cardW, behavior: "smooth" });
  };

  return (
    <section id="latest-articles" className="py-14 bg-white">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="mb-8">
          <p className="text-[0.62rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-2">
            Curated Reading
          </p>
          <h2 className="font-playfair text-[#1a1a4d] text-2xl md:text-3xl font-bold tracking-tight">
            Latest Articles
          </h2>
        </div>

        <div className="relative flex items-center gap-3">
          <button
            onClick={() => scroll("left")}
            aria-label="Previous articles"
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-[#d6ac60] text-white hover:bg-[#c49a4e] transition-all duration-200 rounded-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={scrollRef}
            className="flex-1 flex gap-6 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {blogs.map((blog) => (
              <div
                className="flex-shrink-0 w-[300px] md:w-[320px] snap-start"
                key={blog.slug}
              >
                <BlogCard blog={blog} featured />
              </div>
            ))}
          </div>

          <button
            onClick={() => scroll("right")}
            aria-label="Next articles"
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-[#d6ac60] text-white hover:bg-[#c49a4e] transition-all duration-200 rounded-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
