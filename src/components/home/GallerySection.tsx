"use client"
import { motion } from 'framer-motion';
import Image from 'next/image';

const galleryImages = [
  { src: '/home/living room.jpeg', alt: 'Living Room' },
  { src: '/home/bedroom.jpeg', alt: 'Bedroom' },
  { src: '/home/dining room.jpeg', alt: 'Dining Room' },
  { src: '/home/office.webp', alt: 'Office' },
  { src: '/home/kitchen.webp', alt: 'Kitchen' },
  { src: '/home/outdoor.jpeg', alt: 'Outdoor' },
];

export default function GallerySection() {
  return (
    <section className="section-spacing">
      <div className="container-luxury mb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-serif text-2xl md:text-3xl text-[#111] text-center"
        >
          Follow Us @marahb
        </motion.h2>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-[2px]"
      >
        {galleryImages.map((image, index) => (
          <motion.div
            key={image.alt}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="relative aspect-square overflow-hidden group cursor-pointer"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16.67vw"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
