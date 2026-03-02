"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
  image: string;
  slug: string;
};

function useVisible() {
  const [visible, setVisible] = useState(4);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setVisible(w < 640 ? 1 : w < 768 ? 2 : w < 1024 ? 3 : 4);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return visible;
}

export default function CategoriesSlider({ categories }: { categories: Category[] }) {
  const visible = useVisible();
  const total = categories.length;
  const extended = [...categories, ...categories, ...categories];
  const [pos, setPos] = useState(total);
  const [animate, setAnimate] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardPct = 100 / visible;

  useEffect(() => {
    setAnimate(false);
    setPos(total);
  }, [visible, total]);

  const slide = useCallback((dir: 1 | -1) => {
    setAnimate(true);
    setPos((p) => p + dir);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const handleEnd = () => {
      if (pos >= total * 2) {
        setAnimate(false);
        setPos(pos - total);
      } else if (pos < total) {
        setAnimate(false);
        setPos(pos + total);
      }
    };
    el.addEventListener("transitionend", handleEnd);
    return () => el.removeEventListener("transitionend", handleEnd);
  }, [pos, total]);

  const offset = -(pos * cardPct);

  return (
    <div className="relative w-full px-5">
      <div className="overflow-hidden">
        <div
          ref={trackRef}
          className="flex"
          style={{
            transform: `translateX(${offset}%)`,
            transition: animate ? "transform 400ms ease-in-out" : "none",
          }}
        >
          {extended.map((cat, i) => (
            <div
              key={`${cat.id}-${i}`}
              className="flex-shrink-0 px-3"
              style={{ width: `${cardPct}%` }}
            >
              <Link href={`/${cat.slug}`} className="group cursor-pointer block">
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <h3 className="mt-4 text-center font-serif text-xl text-gray-800">
                  {cat.name}
                </h3>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => slide(-1)}
        aria-label="Previous"
        className="absolute left-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5 text-gray-800">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>
      <button
        onClick={() => slide(1)}
        aria-label="Next"
        className="absolute right-2 top-[42%] -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white border border-gray-300 hover:border-gray-900 transition-colors z-10 shadow-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5 text-gray-800">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}
