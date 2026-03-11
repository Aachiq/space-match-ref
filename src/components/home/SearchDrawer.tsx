"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import Image from "next/image";
import { Product } from "@/types";
import { transformFurnitureProduct } from "@/utils/helpers";
import Link from "next/link";
import AddToCartButton from "../cart/AddToCartButton";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchDrawer: React.FC<SearchDrawerProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProductsByKeyword(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
    if (!isOpen) {
      setSearchQuery("");
      setSearchResult([]);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />

          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
            className="fixed top-0 left-0 w-full bg-white shadow-2xl z-[61] flex flex-col max-h-[85vh] overflow-y-auto"
          >
            <div className="px-6 md:px-10 lg:px-16 py-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-medium tracking-widest uppercase text-gray-400">
                  Search
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-gray-700 transition-colors" />
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search entire store here..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 text-xl font-light text-gray-900 placeholder:text-gray-300 border-b border-gray-200 focus:border-[#d6ac60] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-[#d6ac60] border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {searchResult.length > 0 && (
              <div className="px-6 md:px-10 lg:px-16 pb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-semibold tracking-widest uppercase text-[#d6ac60]">
                    Products
                  </h3>
                  <Link
                    href={`/category/all?search=${encodeURIComponent(searchQuery)}`}
                    className="px-5 py-2 text-xs font-medium tracking-wide uppercase bg-[#d6ac60] hover:bg-[#c49b50] text-white rounded-full transition-colors"
                    onClick={onClose}
                  >
                    View All Results
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-8">
                  {searchResult.map((product) => (
                    <div
                      key={product.id}
                      className="group flex flex-col cursor-pointer"
                    >
                      <Link
                        href={`/product/${product.id}`}
                        onClick={onClose}
                        className="relative aspect-square bg-gray-50 mb-3 overflow-hidden"
                      >
                        {product.discount && (
                          <div className="absolute top-2 left-2 z-10 bg-[#d6ac60] text-white text-[10px] font-bold px-2 py-0.5 tracking-wide">
                            -{product.discount}%
                          </div>
                        )}
                        <Image
                          width={216}
                          height={216}
                          src={product.front_png || "/placeholder.png"}
                          alt={product.name}
                          className="w-full h-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>

                      <div className="space-y-1.5 mb-3">
                        <h3 className="text-sm font-medium text-gray-900 tracking-wide truncate">
                          {product.name}
                        </h3>

                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-900 font-medium flex items-center gap-0.5">
                            <img
                              src="/ed.png"
                              className="w-[1em] h-[1em]"
                              alt=""
                            />
                            {product.price?.toLocaleString()}
                          </span>
                          {product.retail_price && (
                            <span className="text-gray-400 line-through text-xs flex items-center gap-0.5 font-semibold ">
                              <img
                                src="/ed.png"
                                className="w-[1em] h-[1em]"
                                alt=""
                              />
                              {product.retail_price.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600">Price incl. VAT</p>
                      </div>
                      <AddToCartButton
                        product={product}
                        quantity={1}
                        variant="primary"
                        size="sm"
                        className="w-full"
                        showQuantityControls={true}
                        disabled={!product.inStock}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && searchQuery.trim() && searchResult.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-6">
                <Search className="w-10 h-10 text-gray-200 mb-4" />
                <p className="text-gray-400 text-sm">
                  No products found for &ldquo;{searchQuery}&rdquo;
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchDrawer;
