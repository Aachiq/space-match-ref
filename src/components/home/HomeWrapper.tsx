"use client"
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Grid, List, RefreshCw, Heart, Eye, ShoppingCart } from 'lucide-react';

import Link from 'next/link';
import LuxuryProductCard from '@/components/product/LuxuryProductCard';
import { PRODUCT_CATEGORIES, roomTabs, roomTypes, subcategoryToCategory, subSubcategoriesMap } from '@/data/home';
import { getAvailableSubcategories, getFurnitureProductColorHex, transformFurnitureProduct } from '@/utils/helpers';
import { FurnitureProductItem, FurnitureTransformedOutputProduct } from '@/types/product.types';

interface IHomeWrapperProps {
  initialProductsList: FurnitureProductItem[];
}

export default function HomeWrapper({ initialProductsList }: IHomeWrapperProps) {

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');

  const [selectedRoomType, setSelectedRoomType] = useState<string>('all');
  const [selectedProductCategory, setSelectedProductCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState('all');

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [availableColors, setAvailableColors] = useState<string[]>([]);

  // More filters modal state
  const [showMoreFiltersModal, setShowMoreFiltersModal] = useState(false);
  const [colorSearchQuery, setColorSearchQuery] = useState('');
  const [tempSelectedColors, setTempSelectedColors] = useState<string[]>([]);
  const [tempSortBy, setTempSortBy] = useState('featured');
  const [tempSelectedProductCategory, setTempSelectedProductCategory] = useState('all'); // NEW
  const [tempSelectedSubcategory, setTempSelectedSubcategory] = useState('all'); // NEW
  const [tempSelectedSubSubcategory, setTempSelectedSubSubcategory] = useState('all'); // NEW

  // Product state management
  const [products, setProducts] = useState<FurnitureProductItem[]>(initialProductsList);
  const [productsLoading, setLoading] = useState(false);
  const [productsError, setError] = useState<string | null>(null);

  // Modal ref
  const moreFiltersModalRef = useRef<HTMLDivElement>(null);

  const tempAvailableSubcategories = getAvailableSubcategories(selectedRoomType, tempSelectedProductCategory, roomTabs, subcategoryToCategory);

  const tempAvailableSubSubcategories = tempSelectedSubcategory !== "all"
    ? (subSubcategoriesMap[tempSelectedSubcategory] || [])
    : [];

  // API 1 Fetch products with all filters
  useEffect(() => {
    const fetchProductsWithFilters = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build API URL:
        let endpoint = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/${selectedRoomType || 'all'}`;

        // Build query parameters
        const params = new URLSearchParams();

        // Add category filter
        if (selectedProductCategory && selectedProductCategory !== 'all') {
          params.append('category', selectedProductCategory);
        }

        // Add subcategory filter
        if (selectedSubcategory && selectedSubcategory !== 'all') {
          params.append('subcategory', selectedSubcategory);
        }

        // Add subsubcategory filter
        if (selectedSubSubcategory && selectedSubSubcategory !== 'all') {
          params.append('subsubcategory', selectedSubSubcategory);
        }

        const queryString = params.toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        const json = await response.json();

        if (json.result === 'success' && json.data) {
          setProducts(json.data);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err instanceof Error ? err.message : 'Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsWithFilters();
  }, [selectedRoomType, selectedProductCategory, selectedSubcategory, selectedSubSubcategory]);


  // Transform products first
  const transformedProducts = products.map(transformFurnitureProduct);

  // Extract available colors from transformed products
  useEffect(() => {
    if (transformedProducts.length > 0) {
      const colors = new Set<string>();
      transformedProducts.forEach((product) => {
        if (product.colors && Array.isArray(product.colors)) {
          product.colors.forEach((colorObj: any) => {
            if (colorObj && colorObj.name && colorObj.name.trim()) {
              colors.add(colorObj.name.trim());
            }
          });
        }
      });
      setAvailableColors(Array.from(colors).sort());
    } else {
      setAvailableColors([]);
    }
  }, [transformedProducts.length, JSON.stringify(transformedProducts.map(p => p.colors))]);

  // Apply filters
  let filteredProducts = [...transformedProducts];

  // Search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    const searchWords = query.split(/\s+/);
    filteredProducts = filteredProducts.filter((p: FurnitureTransformedOutputProduct) => {
      const nameText = p.name.toLowerCase();
      const brandText = p.brand.toLowerCase();
      const descText = (p.description || '').toLowerCase();
      const combinedText = `${nameText} ${brandText} ${descText}`;
      return searchWords.every(word => combinedText.includes(word));
    });
  }

  // Price range filter
  if (priceRange !== 'all') {
    const [min, max] = priceRange.split('-').map(Number);
    filteredProducts = filteredProducts.filter((p: FurnitureTransformedOutputProduct) => {
      const numericPrice = typeof p.price === 'string'
        ? parseFloat(p.price.replace(/,/g, ''))
        : p.price;
      if (max) {
        return numericPrice >= min && numericPrice <= max;
      } else {
        return numericPrice >= min;
      }
    });
  }

  // Color filter
  if (selectedColors.length > 0) {
    filteredProducts = filteredProducts.filter((p: FurnitureTransformedOutputProduct) =>
      p.colors?.some((c) =>
        selectedColors.some(
          (selectedColor) =>
            selectedColor.toLowerCase() === c.name.toLowerCase()
        )
      )
    );
  }

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        const priceA = typeof a.price === 'string' ? parseFloat(a.price.replace(/,/g, '')) : a.price;
        const priceB = typeof b.price === 'string' ? parseFloat(b.price.replace(/,/g, '')) : b.price;
        return priceA - priceB;
      case 'price-high':
        const priceA2 = typeof a.price === 'string' ? parseFloat(a.price.replace(/,/g, '')) : a.price;
        const priceB2 = typeof b.price === 'string' ? parseFloat(b.price.replace(/,/g, '')) : b.price;
        return priceB2 - priceA2;
      case 'newest':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      case 'rating':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });


  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreFiltersModalRef.current && !moreFiltersModalRef.current.contains(event.target as Node)) {
        setShowMoreFiltersModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handler functions for filters
  const handleOpenMoreFilters = () => {
    setTempSelectedColors([...selectedColors]);
    setTempSortBy(sortBy);
    setTempSelectedProductCategory(selectedProductCategory);
    setTempSelectedSubcategory(selectedSubcategory);
    setTempSelectedSubSubcategory(selectedSubSubcategory);
    setColorSearchQuery('');
    setShowMoreFiltersModal(true);
  };

  const handleApplyMoreFilters = () => {
    setSelectedColors(tempSelectedColors);
    setSortBy(tempSortBy);
    setSelectedProductCategory(tempSelectedProductCategory);
    setSelectedSubcategory(tempSelectedSubcategory);
    setSelectedSubSubcategory(tempSelectedSubSubcategory);
    setShowMoreFiltersModal(false);
  };

  const handleClearMoreFilters = () => {
    // Clear temp states
    setTempSelectedColors([]);
    setTempSortBy('featured');
    setTempSelectedProductCategory('all');
    setTempSelectedSubcategory('all');
    setTempSelectedSubSubcategory('all');

    // Apply cleared states immediately
    setSelectedColors([]);
    setSortBy('featured');
    setSelectedProductCategory('all');
    setSelectedSubcategory('all');
    setSelectedSubSubcategory('all');

    // Close modal
    setShowMoreFiltersModal(false);
  };

  const handleClearAllFilters = () => {
    setSortBy('featured');
    setPriceRange('all');
    setSelectedColors([]);
    setSearchQuery('');
    setSelectedRoomType('all');
    setSelectedProductCategory('all');
    setSelectedSubcategory('all');
    setSelectedSubSubcategory('all');
  };

  // Filter colors based on search
  const filteredColors = availableColors.filter(color =>
    color.toLowerCase().includes(colorSearchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Featured Products Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="mb-8">
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-2">
              Featured Products
            </h2>
            <p className="text-gray-600">
              Handpicked pieces from our premium collections
            </p>
          </div>

          {/* FILTERS SECTION */}
          <div className="bg-gray-50 p-6 rounded-lg shadow-sm mb-8">
            {/* Main Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search - 5 columns */}
              <div className="md:col-span-5">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
                  />
                  <svg
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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
                </div>
              </div>

              {/* Room Type - 2 columns */}
              <div className="md:col-span-2">
                <select
                  value={selectedRoomType}
                  onChange={(e) => setSelectedRoomType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
                  disabled={productsLoading}
                >
                  <option value="all">All Rooms</option>
                  {roomTypes.map(room => (
                    <option key={room.id} value={room.id}>{room.name}</option>
                  ))}
                </select>
              </div>

              {/* Price Range - 2 columns */}
              <div className="md:col-span-2">
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
                >
                  <option value="all">All Prices</option>
                  <option value="0-1000">Under 1,000 AED</option>
                  <option value="1000-3000">1,000 - 3,000 AED</option>
                  <option value="3000-5000">3,000 - 5,000 AED</option>
                  <option value="5000-">Over 5,000 AED</option>
                </select>
              </div>

              {/* More Filters Button - 2 columns */}
              <div className="md:col-span-2">
                <button
                  onClick={handleOpenMoreFilters}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  More Filters
                  {(selectedColors.length > 0 || sortBy !== "featured" || selectedProductCategory !== "all" || selectedSubcategory !== "all" || selectedSubSubcategory !== "all") && (
                    <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">
                      {[
                        selectedColors.length > 0 ? 1 : 0,
                        sortBy !== "featured" ? 1 : 0,
                        selectedProductCategory !== "all" ? 1 : 0,
                        selectedSubcategory !== "all" ? 1 : 0,
                        selectedSubSubcategory !== "all" ? 1 : 0,
                      ].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                </button>
              </div>

              {/* Clear Filters Button - 1 column */}
              <div className="md:col-span-1">
                <button
                  onClick={handleClearAllFilters}
                  disabled={sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedProductCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'}
                  className={`w-full px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors ${sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedProductCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:text-gray-900 border-gray-300 hover:border-gray-400"
                    }`}
                >
                  Clear
                </button>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center justify-end gap-2 mt-4">
              <span className="text-sm text-gray-600 mr-2">View:</span>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-gray-200' : 'bg-white'} transition-colors`}
                  title="Grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-gray-200' : 'bg-white'} transition-colors`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* To be in Loading.tsx Products Loading State */}
          {productsLoading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading products...</p>
            </div>
          )}

          {/* To be in Error.tsx Products Error State */}
          {productsError && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">Error loading products: {productsError}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors inline-flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </button>
            </div>
          )}

          {/* Products Grid/List */}
          {!productsLoading && !productsError && (
            <>
              {viewMode === 'grid' ? (
                <div className="grid gap-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {sortedProducts.slice(0, 8).map((product, index) => (
                    <LuxuryProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      variant="detailed"
                      showWishlist={true}
                      showRating={true}
                      showAddToCart={true}
                      className="shadow-sm hover:shadow-md transition-all duration-300"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedProducts.slice(0, 8).map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                    >
                      <Link href={`/product/${product.slug}`} className="flex flex-col sm:flex-row gap-4 p-4">
                        {/* Product Image */}
                        <div className="relative w-full sm:w-48 h-48 sm:h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                          {product.front_png !== null && product.images.length > 0 &&
                          <img
                            src={product.front_png || product.images?.filter(item => item !== null)[0] }
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />}
                          {product.isNew && (
                            <span className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-1 rounded">
                              New
                            </span>
                          )}
                          {!product.inStock && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="text-white text-sm font-medium">Out of Stock</span>
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <h3 className="font-medium text-gray-900 text-base mb-1 truncate">
                              {product.name}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
                            {product.description && (
                              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                                {product.description}
                              </p>
                            )}
                            {/* Colors */}
                            {product.colors && product.colors.length > 0 && (
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs text-gray-500">Colors:</span>
                                <div className="flex gap-1">
                                  {product.colors.slice(0, 5).map((color: any, idx: any) => (
                                    <div
                                      key={idx}
                                      className="w-4 h-4 rounded-full border border-gray-300"
                                      style={{ backgroundColor: color.hex }}
                                      title={color.name}
                                    />
                                  ))}
                                  {product.colors.length > 5 && (
                                    <span className="text-xs text-gray-500">+{product.colors.length - 5}</span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Price and Actions */}
                          <div className="flex items-center justify-between mt-2">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-lg font-semibold text-gray-900">
                                  {typeof product.price === 'string' ? product.price : product.price.toLocaleString()} AED
                                </span>
                                {product.originalPrice && (
                                  <span className="text-sm text-gray-500 line-through">
                                    {typeof product.originalPrice === 'string' ? product.originalPrice : product.originalPrice.toLocaleString()} AED
                                  </span>
                                )}
                              </div>
                              {product.stock && (
                                <p className="text-xs text-gray-500 mt-1">
                                  {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
                                </p>
                              )}
                            </div>

                            {/* Quick Actions */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Add to wishlist logic
                                }}
                                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                title="Add to wishlist"
                              >
                                <Heart className="w-5 h-5 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Quick view logic
                                }}
                                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                title="Quick view"
                              >
                                <Eye className="w-5 h-5 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Add to cart logic
                                }}
                                disabled={!product.inStock}
                                className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                              >
                                <ShoppingCart className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* No Products Message */}
              {sortedProducts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-600">No products found for the selected category.</p>
                </div>
              )}
            </>
          )}

          {/* View All Products Button */}
          {sortedProducts.length > 0 && (
            <div className="text-center mt-12">
              <Link
                href="/category/all"
                className="inline-flex items-center bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
              >
                View All Products
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          )}

          {/* More Filters Modal */}
          <AnimatePresence>
            {showMoreFiltersModal && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowMoreFiltersModal(false)}
                  className="fixed inset-0 bg-black bg-opacity-70 z-[100]"
                />

                {/* Modal */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed top-[100px] bottom-4 left-0 right-0 z-[101] flex items-center justify-center p-4 sm:p-6"
                >
                  <div ref={moreFiltersModalRef} className="bg-white rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-4xl w-full max-h-full overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                      <h2 className="text-lg sm:text-xl font-semibold">More Filters</h2>
                      <button
                        onClick={() => setShowMoreFiltersModal(false)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {/* Content */}
                    <div className="px-4 sm:px-6 py-4 sm:py-6 overflow-y-auto flex-1">
                      <div className="space-y-6 sm:space-y-8">
                        {/* Sort By Section */}
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Sort By</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            {[
                              { value: "featured", label: "Featured" },
                              { value: "price-low", label: "Price: Low to High" },
                              { value: "price-high", label: "Price: High to Low" },
                              { value: "newest", label: "Newest" }
                            ].map((option) => (
                              <button
                                key={option.value}
                                onClick={() => setTempSortBy(option.value)}
                                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border-2 text-sm font-medium transition-colors ${tempSortBy === option.value
                                  ? "border-black bg-gray-100 text-black"
                                  : "border-gray-200 hover:border-gray-300 text-gray-700"
                                  }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Category Section - Always visible */}
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Category</h3>
                          <select
                            value={tempSelectedProductCategory}
                            onChange={(e) => {
                              setTempSelectedProductCategory(e.target.value);
                              setTempSelectedSubcategory('all');
                              setTempSelectedSubSubcategory('all');
                            }}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
                          >
                            <option value="all">All Categories</option>
                            {PRODUCT_CATEGORIES.map((cat) => (
                              <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Subcategory Section - Show when room type or category is selected */}
                        {tempAvailableSubcategories.length > 0 && (
                          <div>
                            <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Subcategory</h3>
                            <select
                              value={tempSelectedSubcategory}
                              onChange={(e) => {
                                setTempSelectedSubcategory(e.target.value);
                                setTempSelectedSubSubcategory('all');
                              }}
                              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
                            >
                              <option value="all">All Subcategories</option>
                              {tempAvailableSubcategories.map((subcat) => (
                                <option key={subcat} value={subcat}>{subcat}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* SubSubcategory Section */}
                        {tempSelectedSubcategory !== 'all' && tempAvailableSubSubcategories.length > 0 && (
                          <div>
                            <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Sub-Subcategory</h3>
                            <select
                              value={tempSelectedSubSubcategory}
                              onChange={(e) => setTempSelectedSubSubcategory(e.target.value)}
                              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
                            >
                              <option value="all">All Sub-Subcategories</option>
                              {tempAvailableSubSubcategories.map((subsubcat) => (
                                <option key={subsubcat} value={subsubcat}>{subsubcat}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Colors Section */}
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Colors</h3>

                          {/* Search Bar */}
                          <div className="relative mb-4">
                            <input
                              type="text"
                              placeholder="Search colors..."
                              value={colorSearchQuery}
                              onChange={(e) => setColorSearchQuery(e.target.value)}
                              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 pl-9 sm:pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
                            />
                            <svg
                              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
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
                          </div>

                          {/* Horizontal Scrollable Color Row */}
                          <div className="relative">
                            {filteredColors.length > 0 ? (
                              <div className="relative group">
                                {/* Left Arrow */}
                                <button
                                  onClick={() => {
                                    const container = document.getElementById('furniture-color-scroll-container');
                                    if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                                  }}
                                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                  aria-label="Scroll left"
                                >
                                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                  </svg>
                                </button>

                                {/* Scrollable Container */}
                                <div
                                  id="furniture-color-scroll-container"
                                  className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                                  style={{ scrollbarWidth: 'thin' }}
                                >
                                  {filteredColors.map((color) => (
                                    <label
                                      key={color}
                                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border border-gray-200 flex-shrink-0 whitespace-nowrap"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={tempSelectedColors.includes(color)}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setTempSelectedColors([...tempSelectedColors, color]);
                                          } else {
                                            setTempSelectedColors(tempSelectedColors.filter(c => c !== color));
                                          }
                                        }}
                                        className="w-4 h-4 text-black rounded focus:ring-2 focus:ring-black"
                                      />
                                      <div
                                        className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0"
                                        style={{ backgroundColor: getFurnitureProductColorHex(color) }}
                                      />
                                      <span className="text-sm font-medium text-gray-700">{color}</span>
                                    </label>
                                  ))}
                                </div>

                                {/* Right Arrow */}
                                <button
                                  onClick={() => {
                                    const container = document.getElementById('furniture-color-scroll-container');
                                    if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                                  }}
                                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                  aria-label="Scroll right"
                                >
                                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </button>
                              </div>
                            ) : (
                              <p className="text-gray-500 text-sm text-center py-4">No colors found</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                      <button
                        onClick={handleClearMoreFilters}
                        className="text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Clear All
                      </button>
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          onClick={() => setShowMoreFiltersModal(false)}
                          className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleApplyMoreFilters}
                          className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-black hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          Apply Filters
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16" style={{ backgroundColor: '#FAF6E7' }}>
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">
              Need Help Choosing?
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Our design experts are here to help you create the perfect space.
              Get personalized recommendations and styling advice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/virtual-stores"
                className="bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
              >
                Explore Virtual Showrooms
              </Link>
              <button className="border border-black text-black px-8 py-4 font-medium hover:bg-black hover:text-white transition-colors uppercase tracking-wide">
                Book Design Consultation
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
