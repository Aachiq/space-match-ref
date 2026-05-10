"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const GOLD = "#C9A96E";

interface Props {
  beforeSrc: string;
  beforeAlt: string;
  afterSrc: string;
  afterAlt: string;
  aspectClass?: string;
  sizes?: string;
}

export default function BeforeAfterCompareSlider({
  beforeSrc,
  beforeAlt,
  afterSrc,
  afterAlt,
  aspectClass = "aspect-[4/3]",
  sizes = "(max-width: 768px) 100vw, 50vw",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [position, setPosition] = useState(50);

  const setFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!draggingRef.current) return;
      const clientX =
        "touches" in e ? e.touches[0]?.clientX : (e as MouseEvent).clientX;
      if (typeof clientX !== "number") return;
      e.preventDefault();
      setFromClientX(clientX);
    };
    const onUp = () => { draggingRef.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [setFromClientX]);

  const startDrag = (clientX: number) => {
    draggingRef.current = true;
    setFromClientX(clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - (e.shiftKey ? 10 : 2)));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + (e.shiftKey ? 10 : 2)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPosition(100);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${aspectClass} overflow-hidden select-none touch-none`}
      onMouseDown={(e) => startDrag(e.clientX)}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) startDrag(t.clientX);
      }}
    >
      {/* BEFORE — full-bleed base layer */}
      <Image
        src={beforeSrc}
        alt={beforeAlt}
        fill
        sizes={sizes}
        className="object-cover pointer-events-none"
        draggable={false}
      />
      <div className="absolute inset-0 bg-black/15 pointer-events-none" />

      {/* AFTER — clipped overlay revealed from the left */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={afterSrc}
          alt={afterAlt}
          fill
          sizes={sizes}
          className="object-cover"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <span
        className="absolute top-3 left-3 text-[11px] font-semibold px-2 py-1 rounded z-20"
        style={{ backgroundColor: GOLD, color: "#fff" }}
      >
        After
      </span>
      <span
        className="absolute top-3 right-3 text-[11px] font-semibold px-2 py-1 rounded z-20"
        style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "#fff" }}
      >
        Before
      </span>

      {/* Divider line */}
      <div
        className="absolute top-0 bottom-0 z-10 pointer-events-none"
        style={{
          left: `${position}%`,
          transform: "translateX(-50%)",
          width: 2,
          backgroundColor: "#fff",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.15)",
        }}
      />

      {/* Drag handle */}
      <button
        type="button"
        role="slider"
        aria-label="Drag to compare before and after"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onKeyDown={onKeyDown}
        onMouseDown={(e) => { e.stopPropagation(); startDrag(e.clientX); }}
        onTouchStart={(e) => {
          e.stopPropagation();
          const t = e.touches[0];
          if (t) startDrag(t.clientX);
        }}
        className="absolute top-1/2 z-20 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{
          left: `${position}%`,
          transform: "translate(-50%, -50%)",
          // @ts-expect-error custom focus ring color via CSS var
          "--tw-ring-color": GOLD,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4" stroke="#1A1A1A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}
