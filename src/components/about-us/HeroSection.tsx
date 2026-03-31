import Image from "next/image";
import Link from "next/link";
import FramerMotion from "@/components/common/FramerMotion";

export default function HeroSection() {
  return (
    <section className="relative w-full h-[90vh] min-h-[560px] overflow-hidden">
      <Image
        src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080"
        alt="Spacematch luxury interior"
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />

      <div className="absolute inset-0 flex items-center">
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="max-w-xl"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-[#d6ac60] mb-4 font-sans">
              About Spacematch
            </p>
            <h1 className="font-playfair text-4xl md:text-5xl lg:text-6xl text-white leading-tight mb-6">
              A New Standard in Luxury Furniture &amp; Interior Solutions
            </h1>
            <Link
              href="/category/all"
              className="inline-block border border-[#d6ac60] text-[#d6ac60] px-8 py-3 text-xs uppercase tracking-[0.25em] font-sans hover:bg-[#d6ac60] hover:text-black transition-all duration-300"
            >
              Explore Our Collections
            </Link>
          </FramerMotion>
        </div>
      </div>
    </section>
  );
}
