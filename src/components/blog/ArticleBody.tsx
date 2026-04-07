"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ContentBlock } from "@/data/blogs";

interface ArticleBodyProps {
  content: ContentBlock[];
}

function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="mt-4 divide-y divide-[rgba(214,172,96,0.12)]">
      {items.map((item, i) => (
        <div key={i} className="py-5">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex items-start justify-between w-full text-left gap-4"
            aria-expanded={open === i}
          >
            <span className="text-[1rem] font-semibold text-[#1a1a4d] leading-snug tracking-tight font-sans">
              {item.question}
            </span>
            <span className="text-[#d6ac60] flex-shrink-0 mt-0.5">
              {open === i ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </button>
          {open === i && (
            <p className="mt-3 text-[0.9rem] text-gray-600 font-light leading-relaxed">
              {item.answer}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ArticleBody({ content }: ArticleBodyProps) {
  return (
    <article className="max-w-[1100px] mx-auto px-6 pt-3 pb-10 md:pb-14 font-playfair text-[#2a2a2a]">
      {content.map((block, idx) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p
                key={idx}
                className="text-[0.97rem] text-gray-700 font-light leading-[1.85] mb-5"
                dangerouslySetInnerHTML={{ __html: block.html }}
              />
            );

          case "h2":
            return (
              <h2
                key={idx}
                className="font-playfair text-[#1a1a4d] text-2xl md:text-[1.8rem] font-bold leading-snug tracking-tight mt-14 mb-5"
              >
                {block.text}
              </h2>
            );

          case "h3":
            return (
              <h3
                key={idx}
                className="font-playfair text-[#1a1a4d] text-xl font-semibold leading-snug tracking-tight mt-8 mb-4"
              >
                {block.text}
              </h3>
            );

          case "stats":
            return (
              <div key={idx} className="my-10">
                <p className="text-[0.62rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-5 font-sans">
                  {block.label}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  {block.cards.map((card, ci) => (
                    <div
                      key={ci}
                      className="bg-white border border-[rgba(214,172,96,0.15)] p-6 relative hover:border-[#d6ac60] hover:shadow-sm transition-all duration-300 group"
                    >
                      <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#d6ac60]" />
                      <div className="font-playfair text-[2rem] font-bold text-[#d6ac60] leading-none mb-2">
                        {card.value}
                      </div>
                      <div className="text-[0.82rem] text-gray-800 font-medium mb-1.5 leading-snug">
                        {card.label}
                      </div>
                      <div className="text-[0.68rem] text-gray-400 font-sans">{card.source}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-[#F8F5F2] border border-[rgba(214,172,96,0.12)] p-6 text-[0.92rem] text-gray-700 leading-relaxed font-light">
                  {block.narrative}
                </div>
              </div>
            );

          case "takeaways":
            return (
              <div
                key={idx}
                className="bg-[#F8F5F2] border border-[rgba(214,172,96,0.15)] border-l-[3px] border-l-[#d6ac60] px-8 py-7 my-10"
              >
                {block.sections.map((section, si) => (
                  <div key={si} className={si > 0 ? "mt-6" : ""}>
                    <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-[#d6ac60] mb-4 font-sans">
                      {section.label}
                    </p>
                    <ul className="space-y-0">
                      {section.items.map((item, ii) => (
                        <li
                          key={ii}
                          className="text-[0.92rem] text-gray-700 font-light leading-relaxed py-2.5 border-b border-[rgba(214,172,96,0.12)] last:border-0 flex items-start gap-3"
                        >
                          <span className="text-[#d6ac60] flex-shrink-0 text-sm mt-0.5">→</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );

          case "verdict":
            return (
              <div
                key={idx}
                className="bg-[#F8F5F2] border-l-[3px] border-l-[#d6ac60] px-8 py-7 my-10"
              >
                <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-[#d6ac60] mb-4 font-sans">
                  {block.label}
                </p>
                <p
                  className="text-[0.95rem] text-gray-700 font-light leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: block.html }}
                />
              </div>
            );

          case "image":
            return (
              <figure key={idx} className="my-9">
                <div className="relative w-full rounded-sm overflow-hidden shadow-sm">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    width={1100}
                    height={0}
                    className="w-full h-auto"
                    sizes="(max-width: 1100px) 100vw, 1100px"
                  />
                </div>
                {block.caption && (
                  <figcaption className="text-[0.82rem] text-gray-400 italic mt-3 leading-relaxed">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "inlineCta":
            return (
              <div
                key={idx}
                className="flex items-center justify-between flex-wrap gap-4 bg-[rgba(214,172,96,0.05)] border border-[rgba(214,172,96,0.2)] px-6 py-5 my-8"
              >
                <p className="text-[0.9rem] text-gray-600 font-light max-w-[520px] leading-relaxed m-0">
                  {block.text}
                </p>
                <Link
                  href={block.linkHref}
                  className="text-[0.72rem] font-semibold tracking-[0.16em] uppercase text-[#d6ac60] border border-[#d6ac60] px-5 py-2.5 hover:bg-[#d6ac60] hover:text-[#1a1a4d] transition-all duration-200 whitespace-nowrap flex-shrink-0 font-sans"
                >
                  {block.linkText}
                </Link>
              </div>
            );

          case "piecesGrid":
            return (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-10">
                {block.pieces.map((piece, pi) => (
                  <div
                    key={pi}
                    className={`bg-white border border-[rgba(214,172,96,0.15)] p-7 relative hover:shadow-sm transition-all duration-300 ${
                      piece.anchor ? "hover:border-[#d6ac60]" : "hover:border-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-0 left-0 right-0 h-[2px] ${
                        piece.anchor ? "bg-[#d6ac60]" : "bg-gray-100"
                      }`}
                    />
                    <div
                      className={`font-playfair text-[2rem] font-bold mb-3 ${
                        piece.anchor ? "text-[#d6ac60]" : "text-[#d6ac60]"
                      }`}
                    >
                      {piece.icon}
                    </div>
                    <h4
                      className={`font-playfair text-[1.15rem] font-semibold mb-2 tracking-tight ${
                        piece.anchor ? "text-[#d6ac60]" : "text-[#1a1a4d]"
                      }`}
                    >
                      {piece.name}
                    </h4>
                    <p className="text-[0.86rem] text-gray-600 font-light leading-relaxed">
                      {piece.text}
                    </p>
                  </div>
                ))}
              </div>
            );

          case "materialGrid":
            return (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 my-10">
                {block.materials.map((mat, mi) => (
                  <div
                    key={mi}
                    className="bg-white border border-[rgba(214,172,96,0.15)] p-6 hover:border-[#d6ac60] hover:shadow-sm transition-all duration-300 relative"
                  >
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gray-100" />
                    <div className="font-semibold text-[0.95rem] text-[#1a1a4d] mb-1.5 tracking-tight">
                      {mat.name}
                    </div>
                    <div className="text-[0.82rem] text-gray-500 font-light leading-relaxed mb-3">
                      {mat.desc}
                    </div>
                    <div className="text-[0.65rem] font-semibold tracking-[0.14em] uppercase text-[#d6ac60] font-sans">
                      {mat.rating}
                    </div>
                  </div>
                ))}
              </div>
            );

          case "stylePills":
            return (
              <div key={idx} className="flex flex-wrap gap-2 my-7">
                {block.pills.map((pill, pi) => (
                  <span
                    key={pi}
                    className="text-[0.78rem] px-4 py-2 border border-[rgba(214,172,96,0.3)] text-[#d6ac60] bg-[rgba(214,172,96,0.05)] tracking-wide font-sans"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            );

          case "checklist":
            return (
              <div key={idx} className="bg-[#1a1a4d] px-8 py-8 md:px-10 md:py-10 my-12 relative">
                <span className="absolute -top-3 left-8 bg-[#d6ac60] text-[#1a1a4d] text-[0.6rem] font-semibold tracking-[0.22em] uppercase px-3 py-1 font-sans">
                  BUYING CHECKLIST
                </span>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  {block.items.map((item, ci) => (
                    <li
                      key={ci}
                      className="flex items-start gap-3 text-[0.88rem] text-white/85 font-light leading-relaxed"
                    >
                      <span className="text-[#d6ac60] flex-shrink-0 font-semibold mt-0.5">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );

          case "ctaBlock":
            return (
              <div
                key={idx}
                className="bg-[#1a1a4d] text-white text-center px-8 py-14 md:py-16 my-14 relative overflow-hidden"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(ellipse at 50% 100%, rgba(214,172,96,0.14) 0%, transparent 70%)",
                  }}
                />
                <div className="relative">
                  <h2 className="font-playfair text-white text-2xl md:text-3xl font-bold tracking-tight mb-4">
                    {block.headline}
                  </h2>
                  <p className="text-white/75 max-w-[460px] mx-auto text-[0.95rem] font-light mb-8 leading-relaxed">
                    {block.subtext}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {block.buttons.map((btn, bi) => (
                      <Link
                        key={bi}
                        href={btn.href}
                        className={`inline-block text-[0.72rem] font-semibold tracking-[0.16em] uppercase px-8 py-3.5 transition-all duration-300 font-sans ${
                          btn.secondary
                            ? "border border-white/40 text-white/85 hover:border-[#d6ac60] hover:text-[#d6ac60]"
                            : "bg-[#d6ac60] text-[#1a1a4d] hover:bg-white hover:scale-105"
                        }`}
                      >
                        {btn.text}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );

          case "faq":
            return (
              <div key={idx} className="mt-14">
                <h2 className="font-playfair text-[#1a1a4d] text-2xl md:text-[1.8rem] font-bold leading-snug tracking-tight mb-2">
                  Frequently Asked Questions
                </h2>
                <FaqAccordion items={block.items} />
              </div>
            );

          default:
            return null;
        }
      })}
    </article>
  );
}
