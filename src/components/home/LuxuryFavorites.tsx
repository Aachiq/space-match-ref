"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeWishlistButton from "./HomeWishlistButton";
import { trackEvent } from "@/lib/analytics";
import {
  getLuxuryFavoritesService,
  IProductsByRoomTypeDTOResponse,
  RoomType,
} from "@/services/product.service";
import { Product } from "@/types";

const tabs = [
  {
    key: "living-room",
    label: "Living Room",
    href: "/category/living-room",
  },
  {
    key: "bedroom",
    label: "Bedroom",
    href: "/category/bedroom",
  },
  {
    key: "dining-room",
    label: "Dining Room",
    href: "/category/dining-room",
  },
  {
    key: "office",
    label: "Office",
    href: "/category/office",
  },
];

function MarqueeTrack({ products }: { products: Product[] }) {
  const doubled = [...products, ...products];
  const trackRef = useRef<HTMLDivElement>(null);
  const isPaused = useRef(false);
  const animRef = useRef<number>(0);
  const speedRef = useRef(0.8);
  const touchStartX = useRef(0);
  const touchScrollLeft = useRef(0);
  const isDragging = useRef(false);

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
    const currentIndex = Math.round(el.scrollLeft / STEP) + dir;
    trackEvent('home_carousel_navigated', {
      carousel: 'luxury_favorites',
      direction: dir === 1 ? 'next' : 'previous',
      current_index: Math.max(0, currentIndex),
    });
    el.scrollBy({ left: dir * STEP, behavior: "smooth" });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isPaused.current = true;
    isDragging.current = true;
    touchStartX.current = e.touches[0].clientX;
    touchScrollLeft.current = trackRef.current?.scrollLeft ?? 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || !trackRef.current) return;
    const dx = touchStartX.current - e.touches[0].clientX;
    const el = trackRef.current;
    el.scrollLeft = touchScrollLeft.current + dx;
    const half = el.scrollWidth / 2;
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
      touchScrollLeft.current -= half;
    } else if (el.scrollLeft < 0) {
      el.scrollLeft += half;
      touchScrollLeft.current += half;
    }
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
    isPaused.current = false;
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        isPaused.current = true;
      }}
      onMouseLeave={() => {
        isPaused.current = false;
      }}
    >
      <div
        ref={trackRef}
        className="flex gap-5 overflow-hidden whitespace-nowrap"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {doubled.map((product, i) => (
          <div
            key={`${product.id}-${i}`}
            className="w-[260px] md:w-[300px] flex-shrink-0 group"
          >
            <div className="flex flex-col items-center">
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                {product.discount && product.discount > 0 ? (
                  <div className="absolute top-3 left-3 z-10 bg-[#d6ac60] text-white text-xs font-bold px-2 py-1 leading-tight">
                    -{product.discount}%
                  </div>
                ) : null}
                <HomeWishlistButton
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.front_png,
                  }}
                />
                {product.front_png && (
                <Image
                  src={product.front_png}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 260px, 300px"
                />
                )}
              </div>
              <div className="pt-4 pb-3 text-center w-full">
                <h3 className="font-medium text-gray-900 text-sm tracking-widest uppercase truncate">
                  {product.name}
                </h3>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <p className="text-sm text-gray-900 font-medium">
                    AED {product.price}
                  </p>
                  {/* {product.originalPrice && (
                    <p className="text-xs text-gray-400 line-through">
                      AED {product.originalPrice}
                    </p>
                  )} */}
                </div>
              </div>
              <Link
                href={`/product/${product.slug}`}
                className="inline-block px-6 py-2.5 text-xs font-medium uppercase tracking-widest bg-gray-900 text-white border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
              >
                View Product
              </Link>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => slide(-1)}
        aria-label="Previous"
        className="absolute left-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="w-5 h-5 text-gray-800"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
      </button>
      <button
        onClick={() => slide(1)}
        aria-label="Next"
        className="absolute right-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="w-5 h-5 text-gray-800"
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

export default function LuxuryFavorites() {
  const [activeTab, setActiveTab] = useState<RoomType>("living-room");
  const [activeProductsRoomType, setActiveProductsRoomType] = useState<
    Product[]
  >([]);
  const [loading, setLoading] = useState(false);

  // fetch product with same roomType excluding ones of same category
  useEffect(() => {
    getLuxuryFavoritesService(activeTab)
      .then((res: IProductsByRoomTypeDTOResponse) => {
        setActiveProductsRoomType(res.data || []);
      })
      .catch((err: unknown) => console.error(err))
      .finally(() => setLoading(false));
  }, [activeTab]);

  return (
    <section className="py-8 md:py-12 bg-white overflow-hidden">
      <div className="container-custom mb-6 md:mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900">
            Luxury Favorites
          </h2>
          <div className="flex overflow-x-auto scrollbar-hide gap-1 flex-nowrap">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium transition-all duration-200 border-b-2 whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.key
                    ? "border-[#d6ac60] text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-[#d6ac60] rounded-full animate-spin"></div>
        </div>
      ) : (
        <MarqueeTrack key={activeTab} products={activeProductsRoomType} />
      )}

      <div className="mt-12 text-center">
        <Link
          href={`/category/${activeTab}`}
          className="inline-block border border-[#d6ac60] text-gray-900 px-10 py-3 text-sm font-medium uppercase tracking-widest hover:bg-[#d6ac60] hover:text-white transition-all duration-300"
        >
          View All
        </Link>
      </div>
    </section>
  );
}
