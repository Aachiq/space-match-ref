"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

type FAQ = {
  id: number;
  question: string;
  answer: string;
};

const faqs: FAQ[] = [
  {
    id: 1,
    question: "What materials are used in this product?",
    answer:
      "Each product page includes detailed information on materials, finishes, dimensions, and care. We work closely with our vendors to ensure specifications are clearly presented so you can shop with confidence.",
  },
  {
    id: 2,
    question: "Can I customize the color or finish?",
    answer:
      "Many of our products can be customized in selected fabrics, colors, finishes, or sizes. Where customization is available, the options will be shown on the product page. For tailored requests, our team is also available on WhatsApp to guide you.",
  },
  {
    id: 3,
    question: "What is the estimated delivery time?",
    answer:
      "Estimated delivery timing is shared on the product page and confirmed during checkout. If an item is made to order or customized, our team will keep you informed on the expected timeline before your order is finalized.",
  },
  {
    id: 4,
    question: "Do you offer delivery and installation in the UAE?",
    answer:
      "Yes, we arrange delivery across the UAE for our listed products. Installation or assembly is also available for selected items where required, and our team will confirm the service details with you before delivery.",
  },
  {
    id: 5,
    question: "Is this product covered by a warranty?",
    answer:
      "Many products include warranty coverage against manufacturing defects. Where applicable, warranty details are provided on the product page or shared with you before purchase so you have full clarity.",
  },
  {
    id: 6,
    question: "How can I contact customer support?",
    answer:
      "Our customer support team is here to assist you with product questions, customization, delivery updates, and order support. You can reach us by phone, WhatsApp, or through our contact page, and we will guide you every step of the way.",
  },
];

function FaqItem({ faq, isOpen, onToggle }: { faq: FAQ; isOpen: boolean; onToggle: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const el = contentRef.current;
    if (!el) return;

    let rafId1: number;
    let rafId2: number;
    let timerId: ReturnType<typeof setTimeout>;
    let cancelled = false;

    if (isOpen) {
      const scrollHeight = el.scrollHeight;
      setHeight(scrollHeight);
      setIsAnimating(true);
      timerId = setTimeout(() => {
        if (!cancelled) {
          setHeight("auto");
          setIsAnimating(false);
        }
      }, 200);
    } else {
      const scrollHeight = el.scrollHeight;
      setHeight(scrollHeight);
      rafId1 = requestAnimationFrame(() => {
        rafId2 = requestAnimationFrame(() => {
          if (!cancelled) {
            setHeight(0);
            setIsAnimating(true);
            timerId = setTimeout(() => {
              if (!cancelled) {
                setIsAnimating(false);
              }
            }, 200);
          }
        });
      });
    }

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      cancelAnimationFrame(rafId1);
      cancelAnimationFrame(rafId2);
    };
  }, [isOpen]);

  return (
    <div className="border-b border-gray-100">
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between py-5 text-left transition-colors duration-200 group ${isOpen ? "text-gray-900" : "text-gray-700 hover:text-gray-900"}`}
      >
        <h3 className="font-medium text-[15px] leading-snug pr-6">
          {faq.question}
        </h3>

        <span className={`flex-shrink-0 transition-colors duration-200 ${isOpen ? "text-[#d6ac60]" : "text-gray-400 group-hover:text-gray-600"}`}>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </button>

      <div
        ref={contentRef}
        style={{
          height: height === "auto" ? "auto" : `${height}px`,
          overflow: "hidden",
          opacity: isOpen || isAnimating ? 1 : 0,
          transition: "height 0.2s ease-out, opacity 0.2s ease-out",
        }}
        aria-hidden={!isOpen}
      >
        <div className="pb-5 pl-0 pr-8">
          <p className="text-[13.5px] text-gray-500 leading-[1.85]">
            {faq.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ProductFaq() {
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

        <div className="divide-y-0">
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
