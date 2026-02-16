"use client"
import { Product } from "@/types";
import { getBestSellerColorHex, transformBestSellerProduct } from "@/utils/helpers";
import { useEffect, useState } from "react";
import { ProductSkeleton } from "../category/ProductSkeleton";
import BestSellerProductCard from "../category/BestSellerProductCard";
import { motion } from 'framer-motion'
import { IBestSellerProduct } from "@/types/product.types";

interface IBestSellersContentProps {
    bestSellersCategory: IBestSellerProduct[]
}

export default function BestSellersContent({ bestSellersCategory }: IBestSellersContentProps) {

    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [sortBy, setSortBy] = useState("bestseller-rank");
    const [priceRange, setPriceRange] = useState("all");
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [availableColors, setAvailableColors] = useState<string[]>([]);


    useEffect(() => {
        if (bestSellersCategory && bestSellersCategory.length > 0) {
            const transformedProducts = bestSellersCategory.map(transformBestSellerProduct);
            setAllProducts(transformedProducts);
            setFilteredProducts(transformedProducts);
            setLoading(false)
        } else {
            setAllProducts([]);
            setFilteredProducts([]);
            setLoading(false);
        }
    }, [])

    // Extract available colors from products
    useEffect(() => {
        if (allProducts.length > 0) {
            const colors = new Set<string>();

            allProducts.forEach((product) => {
                if (product.colors && Array.isArray(product.colors)) {
                    product.colors.forEach((colorObj) => {
                        if (colorObj && colorObj.name && colorObj.name.trim()) {
                            colors.add(colorObj.name.trim());
                        }
                    });
                }
            });

            const uniqueColors = Array.from(colors).sort();
            setAvailableColors(uniqueColors);
        } else {
            setAvailableColors([]);
        }
    }, [allProducts]);

    // Apply filters and sorting
    useEffect(() => {
        let products = [...allProducts];

        // Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            products = products.filter(
                (p: Product) =>
                    p.name.toLowerCase().includes(query) ||
                    p.brand.toLowerCase().includes(query)
            );
        }

        // Apply price range filter
        if (priceRange !== "all") {
            const [min, max] = priceRange.split("-").map(Number);
            products = products.filter((p: Product) => {
                const numericPrice =
                    typeof p.price === "string"
                        ? parseFloat(p.price.replace(/,/g, ""))
                        : p.price;
                if (max) {
                    return numericPrice >= min && numericPrice <= max;
                } else {
                    return numericPrice >= min;
                }
            });
        }

        // Apply color filter
        if (selectedColors.length > 0) {
            products = products.filter((p: Product) =>
                p.colors?.some((c) =>
                    selectedColors.some(
                        (selectedColor) =>
                            selectedColor.toLowerCase() === c.name.toLowerCase()
                    )
                )
            );
        }

        // Apply sorting
        if (sortBy === "bestseller-rank") {
            products.sort((a, b) => (a.bestsellerRank || 999) - (b.bestsellerRank || 999));
        } else if (sortBy === "price-low") {
            products.sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sortBy === "price-high") {
            products.sort((a, b) => Number(b.price) - Number(a.price));
        } else if (sortBy === "most-ordered") {
            products.sort((a, b) => (b.totalOrders || 0) - (a.totalOrders || 0));
        } else if (sortBy === "newest") {
            products.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        }

        setFilteredProducts(products);
    }, [allProducts, sortBy, priceRange, selectedColors, searchQuery]);

    return (
        <div>
            {/* Search Box */}
            <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search bestselling products by name or brand..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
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
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-md"
                            >
                                <option value="bestseller-rank">Bestseller Rank</option>
                                <option value="most-ordered">Most Ordered</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="newest">Newest</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="font-medium">Price Range:</span>
                            <select
                                value={priceRange}
                                onChange={(e) => setPriceRange(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-md"
                            >
                                <option value="all">All Prices</option>
                                <option value="0-1000">Under 1,000 AED</option>
                                <option value="1000-3000">1,000 - 3,000 AED</option>
                                <option value="3000-5000">3,000 - 5,000 AED</option>
                                <option value="5000-">Over 5,000 AED</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="font-medium">Colors:</span>
                            <div className="flex flex-wrap gap-2 max-w-md">
                                {(availableColors.length > 0
                                    ? availableColors
                                    : ["White", "Black", "Gray", "Brown", "Blue", "Green"]
                                ).map((color) => (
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
                                        className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${selectedColors.includes(color)
                                            ? "ring-2 ring-primary-500 ring-offset-2 border-primary-500"
                                            : "border-gray-300 hover:border-gray-400"
                                            }`}
                                        style={{ backgroundColor: getBestSellerColorHex(color) }}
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
                                ))}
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
                    {(sortBy !== "bestseller-rank" ||
                        priceRange !== "all" ||
                        selectedColors.length > 0 ||
                        searchQuery.trim()) && (
                            <button
                                onClick={() => {
                                    setSortBy("bestseller-rank");
                                    setPriceRange("all");
                                    setSelectedColors([]);
                                    setSearchQuery("");
                                }}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:border-gray-400 transition-colors"
                            >
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                </svg>
                                Reset Filters
                            </button>
                        )}
                </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {loading
                    ? Array.from({ length: 8 }, (_, index) => (
                        <ProductSkeleton key={`skeleton-${index}`} />
                    ))
                    : filteredProducts.map((product: Product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <BestSellerProductCard product={product} index={index} />
                        </motion.div>
                    ))}
            </div>

            {filteredProducts.length === 0 && !loading && (
                <div className="text-center py-12">
                    <h3 className="text-xl font-medium mb-2">No bestseller products found</h3>
                    <p className="text-gray-600">
                        Please try adjusting your filters or check back later as our bestsellers list updates regularly.
                    </p>
                </div>
            )}
        </div>
    )
}
