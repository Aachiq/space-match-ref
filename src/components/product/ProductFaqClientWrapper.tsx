"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { FAQ } from "./ProductFaq";

function FaqItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-gray-100">
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between py-5 text-left transition-colors duration-200 group ${
          isOpen ? "text-gray-900" : "text-gray-700 hover:text-gray-900"
        }`}
      >
        <h3 className="font-medium text-[15px] leading-snug pr-6">
          {faq.question}
        </h3>

        <span
          className={`flex-shrink-0 transition-colors duration-200 ${
            isOpen
              ? "text-[#d6ac60]"
              : "text-gray-400 group-hover:text-gray-600"
          }`}
        >
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      <div
        className={`overflow-hidden transition-all duration-200 ${
          isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="pb-5 pr-8">
          <p className="text-[13.5px] text-gray-500 leading-[1.85]">
            {faq.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FaqClientWrapper({ faqs }: { faqs: FAQ[] }) {
  const [expandedItem, setExpandedItem] = useState<number | null>(null);

  const toggleItem = (id: number) => {
    setExpandedItem((prev) => (prev === id ? null : id));
  };

  return (
    <section className="w-full mt-2 bg-white">
      <div className="max-w-3xl mx-auto px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d6ac60] mb-3">
            Got Questions?
          </p>
          <h2 className="font-hatton text-3xl md:text-4xl text-gray-900 leading-tight">
            Client Inquiries
          </h2>
          <div className="mt-4 mx-auto w-12 h-px bg-[#d6ac60]" />
        </div>

        <div>
          {faqs.map((faq) => (
            <FaqItem
              key={faq.id}
              faq={faq}
              isOpen={expandedItem === faq.id}
              onToggle={() => toggleItem(faq.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}