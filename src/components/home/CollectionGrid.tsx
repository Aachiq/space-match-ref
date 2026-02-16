"use client"
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const collections = [
  {
    id: 'living-room',
    name: 'Living Room',
    image: '/home/living room.jpeg',
    href: '/category/living-room',
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    image: '/home/bedroom.jpeg',
    href: '/category/bedroom',
  },
  {
    id: 'dining-room',
    name: 'Dining Room',
    image: '/home/dining room.jpeg',
    href: '/category/dining-room',
  },
  {
    id: 'office',
    name: 'Office',
    image: '/home/office.webp',
    href: '/category/office',
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    image: '/home/kitchen.webp',
    href: '/category/kitchen',
  },
  {
    id: 'outdoor',
    name: 'Outdoor',
    image: '/home/outdoor.jpeg',
    href: '/category/outdoor',
  },
];

export default function CollectionGrid() {
  return (
    <section className="section-spacing bg-white">
      <div className="container-luxury">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif text-2xl md:text-3xl tracking-wide uppercase mb-3">
            Shop by Collection
          </h2>
          <p className="text-[#666] text-sm tracking-wide">
            Curated spaces designed for modern living
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link href={collection.href} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden mb-5">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="text-center space-y-3">
                  <h3 className="text-sm font-medium text-[#111] uppercase tracking-wide">
                    {collection.name}
                  </h3>
                  <span className="inline-block text-xs text-[#111] uppercase tracking-[0.1em] border border-[#111] px-5 py-2 hover:bg-[#111] hover:text-white transition-all duration-300">
                    Shop Now
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
