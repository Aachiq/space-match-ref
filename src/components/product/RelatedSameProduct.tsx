"use client";

import { useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeWishlistButton from "../home/HomeWishlistButton";
import { motion } from "framer-motion";

type Product = {
  id: string;
  name: string;
  price: string;
  originalPrice?: string;
  discount?: number;
  front_png: string;
};

const livingRoom: Product[] = [
  {
    id: "0001df8a-314e-4f8e-8655-c182ee2d3a77",
    name: "ISCHIA",
    price: "24,020",
    originalPrice: "28,500",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/dc45a514-730f-4a0e-9d99-da4fb3555cbe/front_png.jpg",
  },
  {
    id: "0002a33b-5f1f-4291-9c49-033164bcc1aa",
    name: "BOLOGNA",
    price: "8,785",
    originalPrice: "10,200",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/345d37b6-7394-41f5-be8f-7a9901e4a13d/front_png.jpg",
  },
  {
    id: "000e6d7e-47f5-4022-b75c-d43c950cb1c5",
    name: "BOLOGNA",
    price: "11,920",
    originalPrice: "13,500",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/01fee1e6-638e-4e72-8d0c-ac8639e0010c/front_png.jpg",
  },
  {
    id: "002ec0a6-041f-4f89-a1fc-71484d1bd2f4",
    name: "FIRENZE",
    price: "37,555",
    originalPrice: "44,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c55b0475-8837-42bf-8f87-4b3427709172/front_png.jpg",
  },
  {
    id: "00349c74-3e3a-4554-8a33-5608aa808a00",
    name: "VENETIAN",
    price: "27,740",
    originalPrice: "32,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/bf9c66e1-3598-4dfd-bd11-8548b2b44fdc/front_png.png",
  },
];

function MarqueeTrack({ products }: { products: Product[] }) {
  const doubled = [...products, ...products];
  const trackRef = useRef<HTMLDivElement>(null);
  const isPaused = useRef(false);
  const animRef = useRef<number>(0);
  const speedRef = useRef(0.8);

  const CARD_WIDTH = 300;
  const GAP = 20;
  const STEP = CARD_WIDTH + GAP;

  const autoScroll = useCallback(() => {
    const el = trackRef.current;
    if (el && !isPaused.current) {
      el.scrollLeft += speedRef.current;
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) {
        el.scrollLeft -= half;
      }
    }
    animRef.current = requestAnimationFrame(autoScroll);
  }, []);

  useEffect(() => {
    animRef.current = requestAnimationFrame(autoScroll);
    return () => cancelAnimationFrame(animRef.current);
  }, [autoScroll]);

  const slide = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * STEP, behavior: "smooth" });
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => (isPaused.current = true)}
      onMouseLeave={() => (isPaused.current = false)}
    >
      <div ref={trackRef} className="flex gap-5 overflow-hidden whitespace-nowrap">
        {doubled.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="w-[260px] md:w-[300px] flex-shrink-0 group"
          >
            <div className="flex flex-col items-center">
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                <HomeWishlistButton
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.front_png,
                  }}
                />

                <Image
                  src={product.front_png}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 260px, 300px"
                />
              </div>

              <div className="pt-4 pb-3 text-center w-full">
                <h3 className="font-medium text-gray-900 text-sm tracking-widest uppercase truncate">
                  {product.name}
                </h3>

                <div className="flex items-center justify-center gap-2 mt-1">
                  <p className="text-sm text-gray-900 font-medium">
                    AED {product.price}
                  </p>
                </div>
              </div>

              <Link
                href={`/product/${product.id}`}
                className="inline-block px-6 py-2.5 text-xs font-medium uppercase tracking-widest bg-gray-900 text-white border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
              >
                View Product
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* arrows */}
      <button
        onClick={() => slide(-1)}
        className="absolute left-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        ←
      </button>

      <button
        onClick={() => slide(1)}
        className="absolute right-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        →
      </button>
    </div>
  );
}

export default function RelatedSameProduct() {
  return (
    <section className="bg-white overflow-hidden">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-8 text-center"
        >
          <h2 className=" text-4xl md:text-5xl font-semibold text-gray-900">
            Complete Your Space
          </h2>
        </motion.div>

        <MarqueeTrack products={livingRoom} />
    </section>
  );
}