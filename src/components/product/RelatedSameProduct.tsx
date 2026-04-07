"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import HomeWishlistButton from "../home/HomeWishlistButton";
import { motion } from "framer-motion";
import {
  getSimilarProductsService,
  ISimilarProductsDTOResponse,
} from "@/services/product.service";
import { Product } from "@/types";
import { TransformedProduct } from "@/types/product.types";
import { kebab } from "@/utils/helpers";

function MarqueeTrack({ products = [] }: { products?: Product[] }) {
  const doubled = [...products, ...products];
  const trackRef = useRef<HTMLDivElement>(null);

  const CARD_WIDTH = 300;
  const GAP = 20;
  const STEP = CARD_WIDTH + GAP;

  const AUTO_SCROLL_PIXELS = 1;

  const isPaused = useRef(false);
  const resumeTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let animationFrame: number;

    const autoScroll = () => {
      if (!el) return;

      if (!isPaused.current) {
        el.scrollLeft += AUTO_SCROLL_PIXELS;

        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }

      animationFrame = requestAnimationFrame(autoScroll);
    };

    animationFrame = requestAnimationFrame(autoScroll);

    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const slide = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;

    isPaused.current = true;

    el.scrollBy({
      left: dir * STEP,
      behavior: "smooth",
    });

    if (resumeTimeout.current) {
      clearTimeout(resumeTimeout.current);
    }

    resumeTimeout.current = setTimeout(() => {
      isPaused.current = false;
    }, 2000);
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => (isPaused.current = true)}
      onMouseLeave={() => (isPaused.current = false)}
    >
      <div
        ref={trackRef}
        className="flex gap-5 overflow-hidden whitespace-nowrap"
      >
        {doubled.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="w-[260px] md:w-[300px] flex-shrink-0 group"
          >
            <div className="flex flex-col items-center">
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#f7f5f2] shadow-sm transition-shadow duration-300 group-hover:shadow-md">
                <HomeWishlistButton
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.front_png || "",
                  }}
                />

                {product.front_png && (
                <img
                  src={product.front_png}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                )}
              </div>

              <div className="pt-4 pb-3 text-center w-full">
                <h3 className="font-medium text-gray-900 text-[11px] tracking-widest uppercase truncate">
                  {product.name}
                </h3>

                <div className="flex items-center justify-center gap-2 mt-1.5">
                  <p className="text-sm text-gray-800 font-semibold flex items-center gap-1">
                    <img
                      src="/ed.png"
                      className="w-[1em] h-[1em] inline-block align-middle"
                      alt=""
                    />
                    {product.price}
                  </p>
                </div>
              </div>

              <Link
                href={`/product/${product.id}`}
                className="inline-block px-6 py-2.5 text-[10px] font-semibold uppercase tracking-widest bg-gray-900 text-white border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
              >
                View Product
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* LEFT ARROW */}
      <button
        onClick={() => slide(-1)}
        aria-label="Previous"
        className="absolute left-2 top-[42%] -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-[#d6ac60] hover:text-[#d6ac60] transition-colors duration-200 z-10 shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
      </button>

      {/* RIGHT ARROW */}
      <button
        onClick={() => slide(1)}
        aria-label="Next"
        className="absolute right-2 top-[42%] -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-[#d6ac60] hover:text-[#d6ac60] transition-colors duration-200 z-10 shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.25 4.5l7.5 7.5-7.5 7.5"
          />
        </svg>
      </button>
    </div>
  );
}

export default function RelatedSameProduct({
  product,
}: {
  product: TransformedProduct;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const firstRoomType = product.roomType?.split(",")[0].trim() ?? "";
    getSimilarProductsService({
      productId: product.id,
      subcategory: product.subcategory,
      style: product.style,
      colors: product.colors?.map((c) => c.name),
      price: product.price,
      materials: product.materials,
      roomType: kebab(firstRoomType),
    })
      .then((res: ISimilarProductsDTOResponse) => {
        setProducts(res.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [product]);

  if (loading || !products.length) return null;

  return (
    <section className="bg-[#f7f5f2] overflow-hidden py-14">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-10 text-center"
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d6ac60] mb-3">
            Same Collection
          </p>
          <h2 className="font-hatton text-3xl md:text-4xl text-gray-900 leading-tight">
            You May Also Like
          </h2>
          <div className="mt-4 mx-auto w-12 h-px bg-[#d6ac60]" />
        </motion.div>

        <MarqueeTrack products={products} />
      </div>
    </section>
  );
}
