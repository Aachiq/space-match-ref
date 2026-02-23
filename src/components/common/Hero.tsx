
"use client"
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import StyleQuiz from '../quiz/StyleQuiz';
import Link from 'next/link';
import Image from 'next/image';
export default function Hero() {

  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <section className="relative bg-white">
      <div className="min-h-[600px] md:min-h-[700px] relative">
        <div className="container-custom h-full flex items-center relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
            {/* Left Content */}
            <div className="max-w-xl">
              <motion.div
                className="inline-flex items-center px-4 py-2 bg-gray-100 rounded-full mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="text-gray-700 font-medium text-sm tracking-wide uppercase">Curated Living</span>
              </motion.div>

              <motion.h1 
                className="font-didot text-4xl md:text-5xl lg:text-6xl leading-tight mb-6 text-gray-900"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Discover the Art
                <br />
                of Refined Living
              </motion.h1>

              <motion.p 
                className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
               Luxury furniture and home accents, handpicked to reflect your personal style and Gulf heritage.
              </motion.p>

              <motion.div 
                className="flex flex-col sm:flex-row gap-4 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Link 
                  href="/category/all"
                  className="btn-secondary"
                >
                  Explore Collections
                  <ArrowRight size={18} className="ml-2" />
                </Link>
              </motion.div>

              <motion.div
                className="flex items-center space-x-8 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
              </motion.div>
            </div>

            {/* Right Content - Hero Image */}
            <motion.div 
              className="hidden lg:block"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="relative">
                <Image
                  width={584}
                  height={500} 
                  src={'/home/hero.jpg'} 
                  alt="Luxury living room" 
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute bottom-6 left-6 bg-white p-4 shadow-lg">
                  <p className="text-sm font-medium text-gray-900 mb-1">Featured Collection</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">Modern Minimalist</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Style Quiz Modal - Reduced Size */}
      {showQuiz && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl"
          >
            <StyleQuiz onClose={() => setShowQuiz(false)} />
          </motion.div>
        </div>
      )}
    </section>
  )
}


