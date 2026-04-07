"use client";

import Image from "next/image";

const HERO_IMAGE =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663361544432/BD3ky5z5zNepzxQogH6CNj/luxury-living-room-dubai-TrBiw5cAWvdnewuZESXa6c.webp";

export default function BlogHero() {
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
        src={HERO_IMAGE}
        alt="Luxury Living Room — Spacematch Editorial"
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 to-transparent" />

      <div className="relative z-10 w-full pl-12">
        <p className="text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-4">
          Spacematch Editorial
        </p>
        <h1 className="font-playfair text-white text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.15] tracking-tight max-w-xl mb-5">
          Luxury Living
          <br />
          <em className="italic text-[#d6ac60]">Insights</em>
        </h1>
        <p className="text-white/80 text-base md:text-lg font-light max-w-md mb-8 leading-relaxed">
          Discover the art of sophisticated interior design and timeless elegance.
        </p>
        <button
          onClick={handleScroll}
          className="inline-block text-[0.72rem] font-semibold tracking-[0.18em] uppercase bg-[#d6ac60] text-[#1a1a4d] px-7 py-3 hover:bg-white transition-all duration-300 cursor-pointer"
        >
          Explore Articles
        </button>
      </div>
    </section>
  );
}
