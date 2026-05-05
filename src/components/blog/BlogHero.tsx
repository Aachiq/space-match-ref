"use client";

import { ContentTypeSanity } from "@/lib/sanity/types";
import Image from "next/image";
import { renderHeroTitle } from "./ArticleHero";

interface IContentTypesProps {
  contentTypes: ContentTypeSanity;
}

export default function BlogHero({contentTypes}: IContentTypesProps) {
  const handleScroll = () => {
    const target = document.getElementById("all-articles");
    if (!target) return;
    const offset = 120;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section className="relative h-[70vh] min-h-[480px] max-h-[700px] flex items-center overflow-hidden">
      <Image
        src={contentTypes?.hero?.coverImage}
        alt={"Luxury Living Room Spacematch Editorial"}
        className="object-cover"
        fill
        sizes="100vw"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 to-transparent" />

      <div className="relative z-10 w-full pl-12">
        <p className="text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-4">
          {contentTypes?.hero?.editorial}
        </p>
        <h1 className="font-playfair text-white text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.15] tracking-tight max-w-xl mb-5">
            {renderHeroTitle(contentTypes?.hero?.title, contentTypes?.hero?.coloredTitle)}
          {/* <br /> */}
          {/* <em className="italic text-[#d6ac60]">{coloredTitle}</em> */}
        </h1>
        <p className="text-white/80 text-base md:text-lg font-light max-w-md mb-8 leading-relaxed">
          {contentTypes?.hero?.description}
        </p>
        <button
          onClick={handleScroll}
          className="inline-block text-[0.72rem] font-semibold tracking-[0.18em] uppercase bg-[#d6ac60] text-[#1a1a4d] px-7 py-3 hover:bg-white transition-all duration-300 cursor-pointer"
        >
          {contentTypes?.hero?.actionText}
        </button>
      </div>
    </section>
  );
}
