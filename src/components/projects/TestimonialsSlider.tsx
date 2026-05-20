"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";

interface SliderTestimonial {
  text: string;
  author: string;
  rating?: number;
  location?: string;
}

const GOLD = "#c9a96e";

export default function TestimonialsSlider({ testimonials }: { testimonials: SliderTestimonial[] }) {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % testimonials.length);
        setFading(false);
      }, 300);
    }, 3000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  if (!testimonials.length) return null;

  const t = testimonials[current];

  return (
    <div
      style={{
        marginTop: 28,
        backgroundColor: "#111",
        borderRadius: 12,
        padding: 32,
      }}
    >
      <div
        style={{
          opacity: fading ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
          {Array.from({ length: t.rating ?? 5 }).map((_, i) => (
            <Star key={i} size={18} fill={GOLD} stroke={GOLD} strokeWidth={1} />
          ))}
        </div>
        <p
          style={{
            fontFamily: "var(--font-playfair), serif",
            fontSize: "1.1rem",
            color: "white",
            fontStyle: "italic",
            lineHeight: 1.6,
            marginBottom: 16,
          }}
        >
          &ldquo;{t.text}&rdquo;
        </p>
        <p style={{ fontSize: "0.9rem", color: "#aaa" }}>
          &mdash; {t.author}
          {t.location ? `, ${t.location}` : ""}
        </p>
      </div>

      {testimonials.length > 1 && (
        <div style={{ display: "flex", gap: 6, marginTop: 20, justifyContent: "center" }}>
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setFading(true);
                setTimeout(() => { setCurrent(i); setFading(false); }, 300);
              }}
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: i === current ? GOLD : "#555",
                border: "none",
                cursor: "pointer",
                padding: 0,
                transition: "background-color 0.3s",
              }}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
