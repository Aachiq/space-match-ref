"use client"
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

export default function OurStory() {
  return (
    <section className="section-spacing bg-[#fafafa]">
      <div className="container-luxury">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative aspect-[3/4] overflow-hidden order-1"
          >
            <Image
              src="/home/hero.jpg"
              alt="Defining Luxury Living"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="order-2"
          >
            <span className="text-xs font-sans tracking-[0.2em] text-[#666] uppercase mb-4 block">
              Our Story
            </span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#111] leading-tight mb-6">
              Defining Luxury Living
            </h2>
            <p className="font-sans text-[#666] text-base leading-relaxed mb-10 max-w-md">
              At Marahb, we believe that exceptional living spaces begin with extraordinary furniture. Our mission is to bring the world&apos;s finest designs to discerning homeowners who appreciate quality, artistry, and the subtle details that transform a house into a home.
            </p>
            <Link
              href="/about"
              className="btn-outline"
            >
              About Us
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
