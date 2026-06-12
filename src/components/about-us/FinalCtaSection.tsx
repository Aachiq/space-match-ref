import Link from "next/link";
import FramerMotion from "@/components/common/FramerMotion";

export default function FinalCtaSection() {
  return (
    <section className="relative py-10 md:py-14 bg-[#0E0E0D] overflow-hidden">
      {/* subtle background texture */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, #d6ac60 0, #d6ac60 1px, transparent 0, transparent 50%)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="container-custom relative z-10">
        <FramerMotion
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-2xl mx-auto"
        >
          <h2 className="font-playfair italic font-semibold text-3xl md:text-4xl text-white leading-tight mb-4">
            Begin Your Luxury Interior Journey.
          </h2>
          <div
            className="w-10 h-0.5 mx-auto mb-6"
            style={{ backgroundColor: "#d6ac60" }}
          />
          <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-8">
            Discover luxury furniture products in the UAE and connect with qualified buyers and premium interior projects.
          </p>
          <Link
            href="/category/all"
            className="inline-block border border-[#d6ac60] text-[#d6ac60] px-10 py-4 text-xs uppercase tracking-[0.25em] font-sans hover:bg-[#d6ac60] hover:text-black transition-all duration-300"
          >
            Explore Our Collections
          </Link>
        </FramerMotion>
      </div>
    </section>
  );
}
