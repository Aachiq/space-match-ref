"use client"
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
  return (
    <section className="relative w-full h-[85vh] min-h-[500px] max-h-[900px] overflow-hidden bg-black">
      <Image
        src="/home/hero.jpg"
        alt="Luxury living room"
        fill
        priority
        className="object-cover w-full h-full"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 flex items-end justify-center pb-16 md:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Link
            href="/category/all"
            className="inline-block bg-white text-black px-10 py-4 text-sm font-medium tracking-[0.2em] uppercase hover:bg-gray-100 transition-colors duration-300"
          >
            Shop the Collection
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
