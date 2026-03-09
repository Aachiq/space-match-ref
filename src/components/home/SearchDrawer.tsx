"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import Image from "next/image";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Static Data for UI Testing
const staticProducts = [
  {
    id: 1,
    name: "Sashka",
    description: "Single Arm Sofa, Upholstered In Fabric",
    price: 1075,
    originalPrice: 4300,
    discount: 75,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
  {
    id: 2,
    name: "Claro",
    description: "Sectional Sofa, Fully-Upholstered In Boucle Fabric",
    price: 9375,
    originalPrice: 12500,
    discount: 25,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
  {
    id: 3,
    name: "Nube",
    description: "Belted 3 Seater Sofa, Fully-Upholstered In Chenille Fabric",
    price: 5860,
    originalPrice: 7815,
    discount: 25,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
  {
    id: 4,
    name: "Sofia",
    description: "Crescent 4 Seater Sofa, Fully-Upholstered",
    price: 3965,
    originalPrice: 5290,
    discount: 25,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
  {
    id: 5,
    name: "Sofia",
    description: "Crescent 4 Seater Sofa, Fully-Upholstered",
    price: 3965,
    originalPrice: 5290,
    discount: 25,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
  {
    id: 6,
    name: "Sofia",
    description: "Crescent 4 Seater Sofa, Fully-Upholstered",
    price: 3965,
    originalPrice: 5290,
    discount: 25,
    image:
      "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=800&h=600",
  },
];

const SearchDrawer: React.FC<SearchDrawerProps> = ({ isOpen, onClose }) => {
  const [searchResult, setSearchResult] = useState(false);
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: "-100%" }} // start above screen
            animate={{ y: 0 }} // slide down
            exit={{ y: "-100%" }} // slide back up
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 w-full min-h-[35vh] bg-white shadow-2xl z-[61] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                <h2 className="font-serif text-xl text-gray-900">Search</h2>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-2">
              <input
                type="text"
                placeholder="Search products..."
                className="border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black w-full"
              />
            </div>

            {/* Results Grid - Matching attached design */}
            {searchResult && (
              <>
                <div className="flex justify-end pr-2">
                  <button
                    onClick={() => setSearchResult(!searchResult)}
                    className="p-2 hover:bg-gray-100 rounded-full transition font-semibold text-sm hover:underline"
                  >
                    View Result
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-10 p-6">
                  {staticProducts.map((product) => (
                    <div key={product.id} className="group flex flex-col m-2">
                      {/* Image Container */}
                      <div className="relative aspect-square bg-[#f5f5f5] mb-4 overflow-hidden">
                        {/* Discount Badge - Tan/Gold color from screen */}
                        <div className="absolute top-2 left-2 z-10 bg-[#a88a5b] text-white text-[10px] font-bold px-2 py-1">
                          {product.discount}%
                        </div>

                        <Image
                          width={216}
                          height={308}
                          src={product.image}
                          alt={product.name}
                          // fill
                          className="object-contain p-4 transition-transform duration-700 group-hover:scale-110"
                        />
                      </div>

                      {/* Product Details - Clean typography */}
                      <div className="flex flex-col space-y-1 text-left">
                        <h3 className="text-gray-200 text-sm font-medium tracking-wide">
                          {product.name}
                        </h3>

                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400 line-through font-light">
                            {/* Currency Symbol from screen */}
                            <span className="font-serif">Đ</span>{" "}
                            {product.originalPrice.toLocaleString()}
                          </span>
                          <span className="text-[#a88a5b] font-medium">
                            <span className="font-serif">Đ</span>{" "}
                            {product.price.toLocaleString()}
                          </span>
                        </div>

                        <p className="text-[11px] text-gray-500 leading-tight font-light mt-1">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchDrawer;
