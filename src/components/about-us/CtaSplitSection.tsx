import Link from "next/link";
import FramerMotion from "@/components/common/FramerMotion";

const leftBullets = [
  "Tailored design consultation from day one",
  "Curated product selection to match your style",
  "End-to-end project management",
  "White-glove delivery and installation",
];

const rightBullets = [
  "Trade programme with exclusive pricing",
  "Bespoke sourcing for unique requirements",
  "Custom-branded project portals",
  "Dedicated account management",
];

export default function CtaSplitSection() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2">
      {/* LEFT — Light */}
      <FramerMotion
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="bg-white px-10 md:px-16 py-20"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-[#d6ac60] mb-4 font-sans">
          For Homeowners
        </p>
        <h2 className="font-playfair text-3xl md:text-4xl text-gray-900 leading-snug mb-8">
          Your Vision, Realized.
        </h2>
        <ul className="space-y-3 mb-10">
          {leftBullets.map((item) => (
            <li key={item} className="flex items-start gap-3 text-gray-600 text-sm">
              <span
                className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "#d6ac60" }}
              />
              {item}
            </li>
          ))}
        </ul>
        <Link
          href="/category/all"
          className="inline-block bg-black text-white px-8 py-3 text-xs uppercase tracking-[0.2em] font-sans hover:bg-gray-900 transition-colors duration-300"
        >
          Start Shopping
        </Link>
      </FramerMotion>

      {/* RIGHT — Dark */}
      <FramerMotion
        initial={{ opacity: 0, x: 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="bg-[#111110] px-10 md:px-16 py-20"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-[#d6ac60] mb-4 font-sans">
          For Professionals
        </p>
        <h2 className="font-playfair text-3xl md:text-4xl text-white leading-snug mb-8">
          Elevate Every Project.
        </h2>
        <ul className="space-y-3 mb-10">
          {rightBullets.map((item) => (
            <li key={item} className="flex items-start gap-3 text-gray-400 text-sm">
              <span
                className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "#d6ac60" }}
              />
              {item}
            </li>
          ))}
        </ul>
        <Link
          href="/pro-space"
          className="inline-block border border-[#d6ac60] text-[#d6ac60] px-8 py-3 text-xs uppercase tracking-[0.2em] font-sans hover:bg-[#d6ac60] hover:text-black transition-all duration-300"
        >
          Explore Pro Space
        </Link>
      </FramerMotion>
    </section>
  );
}
