
"use client"
import LuxuryProductCard from "@/components/product/LuxuryProductCard";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from 'framer-motion';
import { useEffect, useState } from "react";
import { Product } from "@/types";
import { getColorHex, parsePriceCart, transformArrivalProducts } from "@/utils/helpers";
import { TransformedProduct } from "@/types/product.types";

interface INewArrivalsProps {
  newArrivals: Product[];
}
export default function NewArrivalProducts({newArrivals}: INewArrivalsProps) {
      const [sortBy, setSortBy] = useState('featured');
      const [priceRange, setPriceRange] = useState('all');
      const [selectedColors, setSelectedColors] = useState<string[]>([]);
      const [searchQuery, setSearchQuery] = useState('');
      const [availableColors, setAvailableColors] = useState<string[]>([]);
    
      // Handle sort change
      const handleSortChange = (newSort: string) => {
        setSortBy(newSort);
      };

      // Here hook is client customHook that call API to be replaced by service file.
      // const { products: apiProducts, loading, error, fetchNewArrivals } = useNewArrivals();  
      const apiProducts = newArrivals;

      // Transform products for display
      const allProducts = apiProducts.map(transformArrivalProducts);
    
      // Apply filters and sorting
      let filteredProducts = [...allProducts];
    
      // Apply search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        filteredProducts = filteredProducts.filter(
          (p: TransformedProduct) =>
            p.name.toLowerCase().includes(query) ||
            p.brand.toLowerCase().includes(query)
        );
      }
    
      // Apply price range filter
      if (priceRange !== "all") {
        const [min, max] = priceRange.split("-").map(Number);
        filteredProducts = filteredProducts.filter((p: TransformedProduct) => {
          const productPrice = parsePriceCart(p.price);
          if (max) {
            return productPrice >= min && productPrice <= max;
          } else {
            return productPrice >= min;
          }
        });
      }
    
      // Apply color filter (case-insensitive matching)
      if (selectedColors.length > 0) {
        filteredProducts = filteredProducts.filter((p: TransformedProduct) =>
          p.colors?.some((c) =>
            selectedColors.some(
              (selectedColor) =>
                selectedColor.toLowerCase() === c.name.toLowerCase()
            )
          )
        );
      }
    
      // Apply sorting
      if (sortBy === "price-low") {
        filteredProducts.sort((a, b) => parsePriceCart(a.price) - parsePriceCart(b.price));
      } else if (sortBy === "price-high") {
        filteredProducts.sort((a, b) => parsePriceCart(b.price) - parsePriceCart(a.price));
      } else if (sortBy === "newest") {
        filteredProducts.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      }
    
      // Extract available colors from products
      useEffect(() => {
      if (allProducts.length > 0) {
        const colors = new Set<string>();
    
        allProducts.forEach((product) => {
          product.colors?.forEach((colorObj) => {
            if (colorObj?.name?.trim()) {
              colors.add(colorObj.name.trim());
            }
          });
        });
    
        const uniqueColors = Array.from(colors).sort();
    
        // FIX: Only update if different
        if (uniqueColors.join(",") !== availableColors.join(",")) {
          setAvailableColors(uniqueColors);
        }
      } else {
        // FIX: Only update if needed
        if (availableColors.length !== 0) {
          setAvailableColors([]);
        }
      }
    }, [allProducts]);
    
  return (
    <div>
      {/* New Arrivals Stats */}
      <section className="py-12 bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="text-3xl font-bold mb-2">{allProducts.length}</div>
              <div className="text-gray-300">New Products</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="text-3xl font-bold mb-2">This Week</div>
              <div className="text-gray-300">Latest Additions</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="text-3xl font-bold mb-2">Free</div>
              <div className="text-gray-300">Delivery Available</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="mb-8">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-2">
                Latest Products
              </h2>
              <p className="text-gray-600">
                {filteredProducts.length} brand new pieces waiting to transform your space
              </p>
            </div>
          </div>

          {/* Search Box */}
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products by name or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
              />
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
            {searchQuery && (
              <p className="text-sm text-gray-600 mt-2">
                {filteredProducts.length} result
                {filteredProducts.length !== 1 ? "s" : ""} found for "
                {searchQuery}"
              </p>
            )}
          </div>

          {/* Filters */}
          <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3">
                  <span className="font-medium">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black text-sm"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-medium">Price Range:</span>
                  <select
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black text-sm"
                  >
                    <option value="all">All Prices</option>
                    <option value="0-1000">Under AED 1,000</option>
                    <option value="1000-3000">AED 1,000 - 3,000</option>
                    <option value="3000-5000">AED 3,000 - 5,000</option>
                    <option value="5000-">Over AED 5,000</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-medium">Colors:</span>
                  <div className="flex flex-wrap gap-2 max-w-md">
                    {availableColors.length > 0
                      ? availableColors.map((color) => (
                          <button
                            key={color}
                            onClick={() => {
                              if (selectedColors.includes(color)) {
                                setSelectedColors(
                                  selectedColors.filter((c) => c !== color)
                                );
                              } else {
                                setSelectedColors([...selectedColors, color]);
                              }
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                              selectedColors.includes(color)
                                ? "ring-2 ring-black ring-offset-2 border-black"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                            style={{ backgroundColor: getColorHex(color) }}
                            title={color}
                          >
                            {selectedColors.includes(color) && (
                              <svg
                                className="w-4 h-4 text-white mx-auto"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                          </button>
                        ))
                      : ["White", "Black", "Gray", "Brown", "Blue", "Green"].map(
                          (color) => (
                            <button
                              key={color}
                              onClick={() => {
                                if (selectedColors.includes(color)) {
                                  setSelectedColors(
                                    selectedColors.filter((c) => c !== color)
                                  );
                                } else {
                                  setSelectedColors([...selectedColors, color]);
                                }
                              }}
                              className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                                selectedColors.includes(color)
                                  ? "ring-2 ring-black ring-offset-2 border-black"
                                  : "border-gray-300 hover:border-gray-400"
                              }`}
                              style={{ backgroundColor: color.toLowerCase() }}
                              title={color}
                            >
                              {selectedColors.includes(color) && (
                                <svg
                                  className="w-4 h-4 text-white mx-auto"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </button>
                          )
                        )}
                  </div>
                  {selectedColors.length > 0 && (
                    <button
                      onClick={() => setSelectedColors([])}
                      className="text-sm text-gray-500 hover:text-gray-700 underline"
                    >
                      Clear ({selectedColors.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Reset Filters Button */}
              {(sortBy !== "featured" || priceRange !== "all" || selectedColors.length > 0 || searchQuery.trim()) && (
                <button
                  onClick={() => {
                    setSortBy("featured");
                    setPriceRange("all");
                    setSelectedColors([]);
                    setSearchQuery("");
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:border-gray-400 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid gap-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                >
                  <LuxuryProductCard
                    product={product}
                    index={index}
                    variant="detailed"
                    showWishlist={true}
                    showRating={true}
                    showAddToCart={true}
                    className="shadow-sm hover:shadow-md transition-all duration-300 relative"
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mb-4">
                <Sparkles className="w-12 h-12 text-gray-400 mx-auto" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No New Arrivals Yet</h3>
              <p className="text-gray-600 mb-6">
                We're constantly updating our collection. Check back soon for the latest additions!
              </p>
              <Link
                href="/furniture"
                className="inline-flex items-center bg-black text-white px-6 py-3 font-medium hover:bg-gray-900 transition-colors"
              >
                Browse All Products
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
