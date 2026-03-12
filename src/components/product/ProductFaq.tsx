"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

type FAQ = {
  id: number;
  question: string;
  answer: string;
};

const faqs: FAQ[] = [
  {
    id: 1,
    question: "What materials are used in this product?",
    answer:
      "Each product page includes detailed information on materials, finishes, dimensions, and care. We work closely with our vendors to ensure specifications are clearly presented so you can shop with confidence.",
  },
  {
    id: 2,
    question: "Can I customize the color or finish?",
    answer:
      "Many of our products can be customized in selected fabrics, colors, finishes, or sizes. Where customization is available, the options will be shown on the product page. For tailored requests, our team is also available on WhatsApp to guide you.",
  },
  {
    id: 3,
    question: "What is the estimated delivery time?",
    answer:
      "Estimated delivery timing is shared on the product page and confirmed during checkout. If an item is made to order or customized, our team will keep you informed on the expected timeline before your order is finalized.",
  },
  {
    id: 4,
    question: "Do you offer delivery and installation in the UAE?",
    answer:
      "Yes, we arrange delivery across the UAE for our listed products. Installation or assembly is also available for selected items where required, and our team will confirm the service details with you before delivery.",
  },
  {
    id: 5,
    question: "Is this product covered by a warranty?",
    answer:
      "Many products include warranty coverage against manufacturing defects. Where applicable, warranty details are provided on the product page or shared with you before purchase so you have full clarity.",
  },
  {
    id: 6,
    question: "How can I contact customer support?",
    answer:
      "Our customer support team is here to assist you with product questions, customization, delivery updates, and order support. You can reach us by phone, WhatsApp, or through our contact page, and we will guide you every step of the way.",
  },
];

export default function ProductFaq() {
  const [expandedItem, setExpandedItem] = useState<number | null>(null);

  const toggleItem = (id: number) => {
    setExpandedItem((prev) => (prev === id ? null : id));
  };

  return (
    <section className="w-full mt-2 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-8 text-center"
        >
          <h2 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Client Inquiries
          </h2>
        </motion.div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = expandedItem === faq.id;

            return (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                viewport={{ once: true }}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                {/* Question */}
                <button
                  onClick={() => toggleItem(faq.id)}
                  className="w-full flex items-center justify-between p-6 text-left bg-white hover:bg-gray-50 transition-colors"
                >
                  <h3 className="font-medium text-lg text-gray-900">
                    {faq.question}
                  </h3>

                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>

                {/* Answer */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      exit={{ opacity: 0, scaleY: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      style={{ transformOrigin: "top" }}
                      className="overflow-hidden bg-gray-50 border-t border-gray-200"
                    >
                      <div className="p-6">
                        <p className="text-gray-600 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
