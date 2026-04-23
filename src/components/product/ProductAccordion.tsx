"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { TransformedProduct } from "@/types/product.types";
import ReviewsModal from "./ReviewsModal";
import { trackEvent } from "@/lib/analytics";

interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

const AccordionItem = ({ title, children, isOpen, onToggle }: AccordionItemProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">(isOpen ? "auto" : 0);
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
      }, 300);
    } else {
      const scrollHeight = el.scrollHeight;
      setHeight(scrollHeight);
      rafId1 = requestAnimationFrame(() => {
        rafId2 = requestAnimationFrame(() => {
          if (!cancelled) {
            setHeight(0);
            setIsAnimating(true);
            timerId = setTimeout(() => {
              if (!cancelled) setIsAnimating(false);
            }, 300);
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
    <div className="border-t border-gray-100">
      <button
        onClick={onToggle}
        className="w-full py-5 flex items-center justify-between text-left group hover:opacity-80 transition-opacity duration-200"
      >
        <span className={`text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors duration-200 ${isOpen ? "text-gray-900" : "text-gray-500 group-hover:text-gray-800"}`}>
          {title}
        </span>
        <span className={`text-lg font-light transition-all duration-300 flex-shrink-0 ml-4 ${isOpen ? "text-[#d6ac60]" : "text-gray-400 group-hover:text-gray-600"}`}>
          {isOpen ? "−" : "+"}
        </span>
      </button>
      <div
        ref={contentRef}
        style={{
          height: height === "auto" ? "auto" : `${height}px`,
          overflow: "hidden",
          opacity: isOpen || isAnimating ? 1 : 0,
          transition: "height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        aria-hidden={!isOpen}
      >
        <div className="pb-6 text-[13.5px] text-gray-500 leading-[1.8] space-y-3 pr-6">
          {children}
        </div>
      </div>
    </div>
  );
};

interface IProductAccordionProps {
  product: TransformedProduct;
}

export default function ProductAccordion({ product }: IProductAccordionProps) {
  const [openSection, setOpenSection] = useState<string | null>("DESCRIPTION");
  const [showReviewsModal, setShowReviewsModal] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  // Auto-open review modal when redirected back after OAuth sign-in
  useEffect(() => {
    if (searchParams.get("openReview") === "true") {
      setShowReviewsModal(true);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("openReview");
      const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      router.replace(newUrl);
    }
  }, [searchParams]);

  const toggle = (id: string) => {
    const willExpand = openSection !== id;
    trackEvent('product_accordion_toggled', {
      product_id: product.id,
      product_name: product.name,
      section: id.toLowerCase(),
      expanded: willExpand,
    });
    setOpenSection(willExpand ? id : null);
  };

  const { dimensions, weight, assemblyRequired } = product;

  return (
    <>
      <div className="w-full mt-6 border-t border-gray-100">
        <AccordionItem
          title="Description"
          isOpen={openSection === "DESCRIPTION"}
          onToggle={() => toggle("DESCRIPTION")}
        >
          <p dangerouslySetInnerHTML={{ __html: product.description }} />
        </AccordionItem>

        <AccordionItem
          title="Quality of Materials Used"
          isOpen={openSection === "MATERIALS"}
          onToggle={() => toggle("MATERIALS")}
        >
          <p>
            Our products are crafted using carefully selected premium materials,
            ensuring durability, refined design, and lasting comfort.
          </p>
          <p>
            Materials may include high-quality fabrics, leather, wood, metal, or
            stone depending on the product.
          </p>
          <p className="font-medium text-gray-700">
            Material: Upholstery fabric; wooden frame; metal supports
          </p>
        </AccordionItem>

        <AccordionItem
          title="Dimensions & Weight"
          isOpen={openSection === "DIMENSIONS"}
          onToggle={() => toggle("DIMENSIONS")}
        >
          <div className="space-y-1.5">
            <p>
              <span className="text-gray-400 font-medium">Dimensions:</span>{" "}
              {280}L × {dimensions?.width}W × {dimensions?.width}H {dimensions?.length}cm
            </p>
            <p>
              <span className="text-gray-400 font-medium">Weight:</span> {weight} kg
            </p>
            <p>
              <span className="text-gray-400 font-medium">Assembly Required:</span>{" "}
              {assemblyRequired ? "Yes" : "No"}
            </p>
          </div>
        </AccordionItem>

        <AccordionItem
          title="Product Care"
          isOpen={openSection === "CARE"}
          onToggle={() => toggle("CARE")}
        >
          <p>
            To maintain the beauty and longevity of your furniture, dust regularly
            and clean spills immediately. Avoid direct sunlight, heat, and
            moisture. Use appropriate cleaners and protective measures for the
            materials of each product. Proper care ensures lasting quality and
            elegance.
          </p>
        </AccordionItem>

        <AccordionItem
          title="Delivery & Shipping"
          isOpen={openSection === "DELIVERY"}
          onToggle={() => toggle("DELIVERY")}
        >
          <p className="font-medium text-gray-700 mb-1">
            Delivery times vary depending on product and location:
          </p>
          <ul className="space-y-1 list-disc pl-4">
            <li>Dubai: 3–5 business days</li>
            <li>Other Emirates & International: 7–14 business days</li>
            <li>Custom / Made-to-Order: 4–8 weeks</li>
          </ul>
          <p className="mt-2 italic text-gray-400">
            Exact delivery estimates are provided at checkout.
          </p>
        </AccordionItem>

        <AccordionItem
          title="Guarantee & Return Policy"
          isOpen={openSection === "GUARANTEE"}
          onToggle={() => toggle("GUARANTEE")}
        >
          <p>
            All products are covered by spacematch. Custom-made items cannot be
            returned or refunded.
          </p>
          <p>
            For any doubts before purchase, contact us for accurate product
            information. Please view our{" "}
            <span className="underline cursor-pointer text-gray-700 hover:text-[#d6ac60] transition-colors">
              Return Policy
            </span>
            .
          </p>
        </AccordionItem>

        <AccordionItem
          title="Additional Information"
          isOpen={openSection === "ADDITIONAL"}
          onToggle={() => toggle("ADDITIONAL")}
        >
          <div className="space-y-2">
            <p>
              <span className="font-medium text-gray-700">SKU:</span> {product.sku}
            </p>
            <p>
              Ensure product dimensions fit elevators and entryways prior to
              purchase. This is the client's responsibility.
            </p>
          </div>
        </AccordionItem>

        <AccordionItem
          title={`Reviews${product.reviews ? ` (${product.reviews})` : ""}`}
          isOpen={openSection === "REVIEWS"}
          onToggle={() => toggle("REVIEWS")}
        >
          <div className="space-y-3">
            {product.rating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg
                      key={i}
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill={i < Math.round(product.rating) ? "#d6ac60" : "#e5e7eb"}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
                <span className="text-[12px] text-gray-500">
                  {product.rating.toFixed(1)} out of 5
                  {product.reviews ? ` · ${product.reviews} reviews` : ""}
                </span>
              </div>
            )}
            <p className="text-[12px] text-gray-400">
              Read what our customers say about this product, or share your own experience.
            </p>
            <button
              onClick={() => {
                trackEvent('product_review_modal_opened', {
                  product_id: product.id,
                  product_name: product.name,
                  source: 'accordion',
                });
                setShowReviewsModal(true);
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-800 hover:text-[#d6ac60] transition-colors duration-200 border-b border-gray-300 hover:border-[#d6ac60] pb-0.5"
            >
              See all reviews &amp; write a review
            </button>
          </div>
        </AccordionItem>
      </div>

      <ReviewsModal
        isOpen={showReviewsModal}
        onClose={() => setShowReviewsModal(false)}
        productId={product.id}
        productName={product.name}
      />
    </>
  );
}
