"use client";

import dynamic from "next/dynamic";

const TestimonialsSection = dynamic(
  () => import("./TestimonialsSection"),
  { ssr: false, loading: () => <div className="py-20 bg-[#f5f5f5]" aria-hidden="true" /> }
);

export default function TestimonialsSectionLazy() {
  return <TestimonialsSection />;
}
