"use client"
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

export default function FeaturedSection() {
  return (
    <section className="section-spacing">
      <div className="container-luxury">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-xs font-sans tracking-[0.2em] text-[#666] uppercase mb-4 block">
              Featured Collection
            </span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#111] leading-tight mb-6">
              Curated Living Spaces
            </h2>
            <p className="font-sans text-[#666] text-base leading-relaxed mb-10 max-w-md">
              Discover our handpicked selection of luxury furniture, where exceptional craftsmanship meets timeless design. Each piece is chosen to elevate your living space with sophistication and comfort.
            </p>
            <Link
              href="/category/living-room"
              className="btn-outline"
            >
              Explore Collection
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative aspect-[4/3] overflow-hidden"
          >
            <Image
              src="/home/living room.jpeg"
              alt="Curated Living Spaces"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
