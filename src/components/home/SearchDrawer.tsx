"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Heart } from "lucide-react";
import Image from "next/image";
import { Product } from "@/types";
import { transformFurnitureProduct } from "@/utils/helpers";
import { sortByQuality } from "@/utils/productQualityScore";
import Link from "next/link";
import AddToCartButton from "../cart/AddToCartButton";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import WishlistAuthModal from "../wishlist/WishlistAuthModal";
import { useSearchParams, usePathname } from "next/navigation";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchDrawer: React.FC<SearchDrawerProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const urlSearchParams = useSearchParams();
  const pathname = usePathname();
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist } =
    useWishlist();
  const { isAuthenticated } = useAuth();
  const [showWishlistAuthModal, setShowWishlistAuthModal] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState<any>(null);
  const [wishlistAnimatingId, setWishlistAnimatingId] = useState<string | null>(
    null,
  );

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
      params.append("sort", "featured");

      const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/all?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error(`Error ${response.status}`);

      const json = await response.json();

      if (json.result === "success" && json.data) {
        const products = sortByQuality(json.data.map(transformFurnitureProduct));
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

  const handleWishlistToggle = async (
    e: React.MouseEvent,
    product: Product,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const primaryImage = product.front_png || product.images?.[0] || "";
    const selectedColor = product.colors?.[0];

    if (!isAuthenticated) {
      setPendingWishlistItem({
        type: "product" as const,
        product_id: product.id,
        name: product.name,
        designer: product.designer,
        price: product.price,
        originalPrice: product.retail_price || product.price,
        image: primaryImage,
        selectedColor,
        category: product.category,
        subcategory: product.subcategory,
        description: product.description,
        inStock: product.inStock,
        rating: product.rating,
        reviews: product.reviews,
      });
      setShowWishlistAuthModal(true);
      return;
    }

    setWishlistAnimatingId(product.id);
    try {
      const inWishlistNow = isInWishlist(product.id, "product");
      if (inWishlistNow) {
        const wishlistItem = wishlist.items.find(
          (item) => item.product_id === product.id && item.type === "product",
        );
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
        }
      } else {
        await addToWishlist({
          type: "product",
          product_id: product.id,
          name: product.name,
          designer: product.designer,
          price: product.price,
          originalPrice: product.retail_price || product.price,
          image: primaryImage,
          selectedColor,
          category: product.category,
          subcategory: product.subcategory,
          description: product.description,
          inStock: product.inStock,
          rating: product.rating,
          reviews: product.reviews,
        });
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setTimeout(() => setWishlistAnimatingId(null), 300);
    }
  };

  const handleWishlistAuthSuccess = async () => {
    setShowWishlistAuthModal(false);
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (pendingWishlistItem) {
      try {
        await addToWishlist(pendingWishlistItem, true);
      } catch (error) {
        console.error("Error adding to wishlist after auth:", error);
      } finally {
        setPendingWishlistItem(null);
      }
    }
  };

  return (
    <>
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
                      href={(() => {
                        const p = new URLSearchParams();
                        p.set("search", searchQuery);
                        const preserve = ["priceMin", "priceMax", "colors", "category", "fabric", "sort"];
                        preserve.forEach((key) => {
                          const val = urlSearchParams.get(key);
                          if (val) p.set(key, val);
                        });
                        const isCategoryPage = pathname.startsWith("/category/");
                        const base = isCategoryPage ? pathname : "/category/all";
                        return `${base}?${p.toString()}`;
                      })()}
                      className="px-5 py-2 text-xs font-medium tracking-wide uppercase bg-[#d6ac60] hover:bg-[#c49b50] text-white rounded-full transition-colors"
                      onClick={onClose}
                    >
                      View All Results
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-8">
                    {searchResult.map((product) => {
                      const inWishlistNow = isInWishlist(product.id, "product");
                      const isAnimating = wishlistAnimatingId === product.id;

                      return (
                        <div key={product.id} className="group flex flex-col">
                          <div className="relative aspect-square bg-gray-50 mb-3 overflow-hidden">
                            <Link
                              href={`/product/${product.slug}`}
                              onClick={onClose}
                              className="block w-full h-full"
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

                            <button
                              onClick={(e) => handleWishlistToggle(e, product)}
                              disabled={isAnimating}
                              className="absolute top-2 right-2 z-10 w-7 h-7 flex items-center justify-center bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 disabled:opacity-50 shadow-sm group/heart rounded-sm"
                            >
                              {isAnimating ? (
                                <div className="w-3.5 h-3.5 border-2 border-[#d6ac60] border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Heart
                                  size={14}
                                  strokeWidth={1.8}
                                  className={`transition-colors duration-200 ${
                                    inWishlistNow
                                      ? "text-[#d6ac60] fill-[#d6ac60]"
                                      : "text-gray-400 hover:text-[#d6ac60]"
                                  }`}
                                />
                              )}
                            </button>

                            {product.inStock && (
                              <div className="absolute bottom-0 left-0 right-0 md:translate-y-full md:group-hover:translate-y-0 transition-transform duration-300 ease-out bg-white/95 backdrop-blur-sm border-t border-gray-100 p-2">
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
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <Link
                              href={`/product/${product.slug}`}
                              onClick={onClose}
                            >
                              <h3 className="text-sm font-medium text-gray-900 tracking-wide truncate hover:text-[#d6ac60] transition-colors">
                                {product.name}
                              </h3>
                            </Link>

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
                                <span className="text-gray-400 line-through text-xs flex items-center gap-0.5 font-semibold">
                                  <img
                                    src="/ed.png"
                                    className="w-[1em] h-[1em]"
                                    alt=""
                                  />
                                  {product.retail_price.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600">
                              Price incl. VAT
                            </p>
                          </div>
                        </div>
                      );
                    })}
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

      {showWishlistAuthModal && (
        <WishlistAuthModal
          isOpen={showWishlistAuthModal}
          onClose={() => {
            setShowWishlistAuthModal(false);
            setPendingWishlistItem(null);
          }}
          onSuccess={handleWishlistAuthSuccess}
        />
      )}
    </>
  );
};

export default SearchDrawer;
