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
    <section className="py-16 md:py-24 bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-serif text-2xl md:text-3xl tracking-wide uppercase mb-3">
            Shop by Collection
          </h2>
          <p className="text-gray-500 text-sm tracking-wide uppercase">
            Improve your space at home with us
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link href={collection.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden mb-4">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="text-center">
                  <h3 className="text-base font-semibold text-gray-900 mb-1">
                    {collection.name}
                  </h3>
                  <span className="text-sm text-gray-500 hover:text-gray-900 transition-colors underline underline-offset-4">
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
