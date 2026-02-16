"use client"
import { motion } from 'framer-motion';
import Link from 'next/link';

const cards = [
  {
    title: 'Curated Selection',
    description: 'Every piece in our collection is carefully chosen by our team of design experts for quality, craftsmanship, and timeless appeal.',
  },
  {
    title: 'Expert Consultation',
    description: 'Our interior design consultants work with you to find pieces that perfectly complement your space and personal style.',
  },
  {
    title: 'White Glove Delivery',
    description: 'From careful packaging to professional installation, we ensure your furniture arrives in perfect condition.',
  },
];

export default function HowWeWork() {
  return (
    <section className="section-spacing bg-white">
      <div className="container-luxury">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-serif text-2xl md:text-3xl tracking-wide uppercase text-center text-[#111] mb-16"
        >
          How We Work
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="border border-[#e5e5e5] p-10"
            >
              <h3 className="font-serif text-lg text-[#111] mb-4">
                {card.title}
              </h3>
              <p className="font-sans text-sm text-[#666] leading-relaxed mb-6">
                {card.description}
              </p>
              <Link
                href="/about"
                className="text-xs font-sans text-[#111] underline underline-offset-4 hover:text-[#666] transition-colors"
              >
                Learn more
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
