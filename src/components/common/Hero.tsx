"use client"
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
  return (
    <section className="relative w-full h-[80vh] min-h-[500px] max-h-[900px] overflow-hidden">
      <Image
        src="/home/hero.jpg"
        alt="Luxury living room"
        fill
        priority
        className="object-cover w-full h-full"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-black/15" />
      <div className="absolute inset-0 flex items-end justify-center pb-16 md:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Link
            href="/category/all"
            className="inline-block bg-transparent text-white px-7 py-3 text-xs font-medium tracking-[0.15em] uppercase border border-white/80 hover:bg-white hover:text-[#111] transition-all duration-300"
          >
            Shop the Collection
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
