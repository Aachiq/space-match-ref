"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { Product } from "@/types";
import { transformFurnitureProduct } from "@/utils/helpers";
import Link from "next/link";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchDrawer: React.FC<SearchDrawerProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch products by keyword
  const fetchProductsByKeyword = async (keyword: string) => {
    if (!keyword.trim()) {
      setSearchResult([]);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("search", keyword.trim());
      params.append("limit", "6");

      const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/all?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error(`Error ${response.status}`);

      const json = await response.json();

      if (json.result === "success" && json.data) {
        const products = json.data.map(transformFurnitureProduct);
        setSearchResult(products);
      } else {
        setSearchResult([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResult([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProductsByKeyword(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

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
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 w-full min-h-[35vh] bg-white shadow-2xl z-[61] flex flex-col"
          >
            {/* Header */}
            <div className="m-6">
              <div className="flex justify-end p-6">
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              {/* Search Input */}
              <div className="p-4">
                <input
                  type="text"
                  placeholder="Search entire store here..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-3 w-full focus:outline-none placeholder:text-2xl placeholder:text-gray-300 text-2xl font-thin"
                />
              </div>
            </div>

            {/* Loading */}
            {loading && (
              <p className="text-gray-500 text-sm py-8 px-4 mt-2">
                Searching...
              </p>
            )}

            {/* Results Grid */}
            {searchResult.length > 0 && (
              <>
                {/* search result header */}
                <div className="flex justify-between px-2 py-4">
                  <h3 className="text-lg font-semibold px-6 mt-3 text-[#d3b176]">
                    PRODUCTS
                  </h3>
                  <Link
                    href={`/category/all?search=${encodeURIComponent(searchQuery)}`}
                    className="p-3 bg-[#d3b176] hover:bg-[#efc988] rounded-full transition text-sm text-white"
                    onClick={onClose}
                  >
                    View More
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-10 p-6">
                  {searchResult.map((product) => (
                    <div
                      key={product.id}
                      className="group flex flex-col m-2 cursor-pointer"
                    >
                      <Link
                        className="relative aspect-square bg-[#f5f5f5] mb-4 overflow-hidden"
                        href={`/product/${product.id}`}
                        onClick={onClose}
                      >
                        {product.discount && (
                          <div className="absolute top-2 left-2 z-10 bg-[#a88a5b] text-white text-[10px] font-bold px-2 py-1">
                            {product.discount}%
                          </div>
                        )}

                        <Image
                          width={216}
                          height={308}
                          src={product.front_png || "/placeholder.png"}
                          alt={product.name}
                          className="object-contain p-4 transition-transform duration-700 group-hover:scale-110"
                        />
                      </Link>

                      <div className="flex flex-col space-y-1 text-left">
                        <h3 className="text-gray-900 text-sm font-medium tracking-wide">
                          {product.name}
                        </h3>

                        <div className="flex items-center gap-2 text-sm">
                          {product.retail_price && (
                            <span className="text-gray-400 line-through font-light flex items-center gap-1">
                              <img
                                src="/ed.png"
                                className="w-[1em] h-[1em]"
                                alt=""
                              />
                              {product.retail_price.toLocaleString()}
                            </span>
                          )}
                          <span className="text-[#a88a5b] font-medium flex items-center gap-1">
                            <img
                              src="/ed.png"
                              className="w-[1em] h-[1em]"
                              alt=""
                            />
                            {product.price?.toLocaleString()}
                          </span>
                        </div>

                        <p className="text-[11px] text-gray-500 leading-tight font-light mt-1">
                          {product.description?.slice(0, 70)}...
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* No Results */}
            {!loading && searchQuery.trim() && searchResult.length === 0 && (
              <p className="text-center text-gray-500 mt-6">
                No products found
              </p>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchDrawer;
