"use client";

import { Product } from "@/types";
import { PaginationMeta } from "@/services/product.service";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ProductCard from "../product/ProductCard";
import { getProductByCatgeoryColorHex } from "@/utils/helpers";
import { ProductSkeleton } from "../category/ProductSkeleton";
import { trackEvent } from "@/lib/analytics";
import {
  ChevronDown,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface INewArrivalsPageContentProps {
  productsByCategory?: Product[];
  meta?: PaginationMeta;
}

const transformProduct = (apiProduct: any): Product => {
  let productColors: string[] = [];
  if (apiProduct.color && typeof apiProduct.color === "string") {
    const colorString = apiProduct.color.trim();
    if (colorString) {
      productColors = colorString.split(",").map((c: string) => c.trim()).filter((c: string) => c.length > 0);
    }
  } else if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
    productColors = apiProduct.colors;
  } else if (apiProduct.available_colors && Array.isArray(apiProduct.available_colors)) {
    productColors = apiProduct.available_colors;
  }
  productColors = productColors
    .filter((c: string) => c && c.toString().trim())
    .map((c: string) => c.toString().replace(/^["']|["']$/g, "").trim())
    .filter((c: string) => c.length > 0);

  const primaryImageUrl =
    apiProduct.front_png || apiProduct.front_image_url || apiProduct.image_url || apiProduct.front_png?.image_url;
  const additionalImages = [
    apiProduct.side_image_url, apiProduct.detail_image_url, apiProduct.lifestyle_image_url,
    apiProduct.angle_2_image, apiProduct.angle_3_image, apiProduct.lifestyle_image,
    ...(apiProduct.additional_images || []),
  ].filter(Boolean);

  return {
    id: apiProduct.id,
    name: apiProduct.name,
    brand: apiProduct.brand || "Unknown Brand",
    front_png: primaryImageUrl || "",
    additional_images: additionalImages,
    designer: apiProduct.brand || "Unknown Designer",
    price: apiProduct.price_numeric ?? apiProduct.price,
    originalPrice: apiProduct.retail_price,
    retail_price: apiProduct.retail_price,
    vat_percent: apiProduct.vat_percent,
    discount: apiProduct.discount,
    currency: "AED",
    images: [primaryImageUrl, ...additionalImages].filter(Boolean),
    colors: productColors.map((color: string) => ({ name: color, hex: getProductByCatgeoryColorHex(color) })),
    category: apiProduct.category?.toLowerCase() || "furniture",
    subcategory: apiProduct.subcategory || "",
    rating: 0, reviews: 0,
    stock: apiProduct.stock_quantity || apiProduct.total_inventory || 0,
    description: apiProduct.description || "",
    inStock: (apiProduct.stock_quantity || apiProduct.total_inventory || 0) > 0,
    featured: false,
    isNew: apiProduct.new_in || true,
    stockQuantity: apiProduct.stock_quantity || apiProduct.total_inventory || 0,
    materials: apiProduct.materials || "",
    dimensions: { length: apiProduct.dimensions_l || 0, width: apiProduct.dimensions_w || 0, height: apiProduct.dimensions_h || 0 },
    weight: apiProduct.weight || 0,
    features: [],
    warranty: apiProduct.warranty || "",
    careInstructions: apiProduct.care_instructions || "",
    assemblyRequired: apiProduct.assembly_required || false,
    style: apiProduct.style || "",
    roomType: apiProduct.room_type || "",
    sku: apiProduct.sku || "",
    countryOfOrigin: apiProduct.country_of_origin || "",
    finish: apiProduct.finish || "",
    shippingCost: apiProduct.shipping_cost || 0,
    tags: apiProduct.tag ? [apiProduct.tag] : [],
    side_png: apiProduct.side_png || "",
    is_fabric: apiProduct.is_fabric || false,
  };
};

export default function NewArrivalsPageContent({ productsByCategory, meta }: INewArrivalsPageContentProps) {
  const navigate = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "featured");

  const _initPriceMin = parseInt(searchParams.get("priceMin") || "0", 10);
  const _initPriceMax = parseInt(searchParams.get("priceMax") || "30000", 10);
  const [priceMin, setPriceMin] = useState(_initPriceMin);
  const [priceMax, setPriceMax] = useState(_initPriceMax);
  const [debouncedPriceMin, setDebouncedPriceMin] = useState(_initPriceMin);
  const [debouncedPriceMax, setDebouncedPriceMax] = useState(_initPriceMax);
  const PRICE_SLIDER_MIN = 0;
  const PRICE_SLIDER_MAX = 30000;

  const [selectedColors, setSelectedColors] = useState<string[]>(
    searchParams.get("colors") ? searchParams.get("colors")!.split(",").filter(Boolean) : [],
  );
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [loading, setLoading] = useState(!(productsByCategory && productsByCategory.length > 0));
  const [availableColors, setAvailableColors] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  const pageFromUrl = parseInt(searchParams.get("page") || "1", 10);
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [totalProducts, setTotalProducts] = useState(meta?.total ?? 0);
  const [totalPages, setTotalPages] = useState(meta?.totalPages ?? 0);

  const [showMoreFiltersModal, setShowMoreFiltersModal] = useState(false);
  const [colorSearchQuery, setColorSearchQuery] = useState("");
  const [tempSelectedColors, setTempSelectedColors] = useState<string[]>([]);
  const [tempSortBy, setTempSortBy] = useState("featured");
  const [tempSelectedCategory, setTempSelectedCategory] = useState("all");

  const moreFiltersModalRef = useRef<HTMLDivElement>(null);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const priceDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rawProducts = productsByCategory || [];
    const next = rawProducts.map((p: any) => transformProduct(p));
    setAllProducts(next);
    setFilteredProducts(next);
    setLoading(false);
    setTotalProducts(meta?.total ?? next.length);
    setTotalPages(meta?.totalPages ?? 0);
  }, [productsByCategory, meta]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (sortBy !== "featured") params.set("sort", sortBy);
    if (debouncedPriceMin > PRICE_SLIDER_MIN) params.set("priceMin", debouncedPriceMin.toString());
    if (debouncedPriceMax < PRICE_SLIDER_MAX) params.set("priceMax", debouncedPriceMax.toString());
    if (selectedColors.length > 0) params.set("colors", selectedColors.join(","));
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (currentPage > 1) params.set("page", currentPage.toString());
    const qs = params.toString();
    setLoading(true);
    navigate.replace(`${pathname}${qs ? `?${qs}` : ""}`);
  }, [sortBy, debouncedPriceMin, debouncedPriceMax, selectedColors, selectedCategory, currentPage, searchQuery, pathname]);

  useEffect(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    if (p !== currentPage) setCurrentPage(p);
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    if (allProducts.length > 0) {
      const colors = new Set<string>();
      const categories = new Set<string>();
      allProducts.forEach((product) => {
        if (product.colors) product.colors.forEach((c) => { if (c?.name?.trim()) colors.add(c.name.trim()); });
        if ((product as any).category) categories.add((product as any).category);
      });
      setAvailableColors(Array.from(colors).sort());
      setAvailableCategories(Array.from(categories).sort());
    } else {
      setAvailableColors([]);
      setAvailableCategories([]);
    }
  }, [allProducts]);

  useEffect(() => {
    const timer = setTimeout(() => { setDebouncedPriceMin(priceMin); setDebouncedPriceMax(priceMax); }, 400);
    return () => clearTimeout(timer);
  }, [priceMin, priceMax]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentPage]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (moreFiltersModalRef.current && !moreFiltersModalRef.current.contains(e.target as Node)) setShowMoreFiltersModal(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) setShowSortDropdown(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (priceDropdownRef.current && !priceDropdownRef.current.contains(e.target as Node)) setShowPriceDropdown(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);

  const isPriceFilterActive = priceMin > PRICE_SLIDER_MIN || priceMax < PRICE_SLIDER_MAX;
  const formatPrice = (v: number) => v.toLocaleString("en-AE");

  const sortOptions = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Newest" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
  ];
  const currentSortLabel = sortOptions.find((o) => o.value === sortBy)?.label || "Featured";
  const filteredColors = availableColors.filter((c) => c.toLowerCase().includes(colorSearchQuery.toLowerCase()));

  const handleOpenMoreFilters = () => {
    setTempSelectedColors([...selectedColors]);
    setTempSortBy(sortBy);
    setTempSelectedCategory(selectedCategory);
    setColorSearchQuery("");
    setShowMoreFiltersModal(true);
  };
  const handleApplyMoreFilters = () => {
    trackEvent("filter_applied", { filter_type: "advanced", colors: tempSelectedColors, sort: tempSortBy });
    setSelectedColors(tempSelectedColors);
    setSortBy(tempSortBy);
    setSelectedCategory(tempSelectedCategory);
    setCurrentPage(1);
    setShowMoreFiltersModal(false);
  };
  const handleClearMoreFilters = () => { setTempSelectedColors([]); setTempSortBy("featured"); setTempSelectedCategory("all"); };

  const isNoFilters = sortBy === "featured" && !isPriceFilterActive && selectedColors.length === 0 && !searchQuery.trim() && selectedCategory === "all";

  return (
    <div className="py-12 bg-primary-50">
      <div className="container-custom">
        {/* FILTERS ROW */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm mb-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4">
            {/* Search — 5 cols */}
            <div className="sm:col-span-2 md:col-span-5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim()) trackEvent("product_searched", { query: e.target.value.trim() });
                    setCurrentPage(1);
                  }}
                  className={`w-full px-4 py-2.5 pl-10 border rounded-lg outline-none transition-colors ${searchQuery.trim() ? "border-[#d6ac60] ring-1 ring-[#d6ac60]/30" : "border-gray-300"} focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60]`}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
              </div>
            </div>

            {/* Price Range — 3 cols */}
            <div className="md:col-span-3" ref={priceDropdownRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowPriceDropdown(!showPriceDropdown)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-lg outline-none transition-colors text-sm ${isPriceFilterActive ? "border-[#d6ac60] ring-1 ring-[#d6ac60]/30 text-gray-900" : "border-gray-300 text-gray-700"}`}
                >
                  <span className={isPriceFilterActive ? "font-medium" : ""}>{isPriceFilterActive ? `${formatPrice(priceMin)} — ${formatPrice(priceMax)} AED` : "Price"}</span>
                  <ChevronDown size={16} className={`text-gray-400 transition-transform ${showPriceDropdown ? "rotate-180" : ""}`} />
                </button>
                {showPriceDropdown && (
                  <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-100 rounded-lg shadow-xl z-50 p-4 animate-[fade-in-up_0.15s_ease-out]">
                    <div className="relative h-5 flex items-center mb-4">
                      <div className="absolute inset-x-0 h-1.5 bg-gray-200 rounded-full" />
                      <div className="absolute h-1.5 bg-[#d6ac60] rounded-full" style={{ left: `${(priceMin / PRICE_SLIDER_MAX) * 100}%`, right: `${100 - (priceMax / PRICE_SLIDER_MAX) * 100}%` }} />
                      <input type="range" min={PRICE_SLIDER_MIN} max={PRICE_SLIDER_MAX} step={100} value={priceMin} onChange={(e) => { setPriceMin(Math.min(Number(e.target.value), priceMax - 100)); setCurrentPage(1); }} className="price-range-thumb absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-none z-10" />
                      <input type="range" min={PRICE_SLIDER_MIN} max={PRICE_SLIDER_MAX} step={100} value={priceMax} onChange={(e) => { setPriceMax(Math.max(Number(e.target.value), priceMin + 100)); setCurrentPage(1); }} className="price-range-thumb absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-none z-20" />
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="number" min={PRICE_SLIDER_MIN} max={priceMax - 100} value={priceMin} onChange={(e) => { setPriceMin(Math.max(PRICE_SLIDER_MIN, Math.min(Number(e.target.value) || 0, priceMax - 100))); setCurrentPage(1); }} className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 outline-none focus:border-[#d6ac60] focus:ring-1 focus:ring-[#d6ac60]/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                      <span className="text-sm text-gray-400">to</span>
                      <input type="number" min={priceMin + 100} max={PRICE_SLIDER_MAX} value={priceMax} onChange={(e) => { setPriceMax(Math.min(PRICE_SLIDER_MAX, Math.max(Number(e.target.value) || 0, priceMin + 100))); setCurrentPage(1); }} className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 outline-none focus:border-[#d6ac60] focus:ring-1 focus:ring-[#d6ac60]/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* More Filters — 2 cols */}
            <div className="md:col-span-2">
              <button
                onClick={handleOpenMoreFilters}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors border ${selectedColors.length > 0 || selectedCategory !== "all" ? "border-[#d6ac60] bg-[#d6ac60]/5 text-[#b8923d] hover:bg-[#d6ac60]/10" : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                More Filters
                {(selectedColors.length > 0 || selectedCategory !== "all") && (
                  <span className="bg-[#d6ac60] text-white text-xs px-2 py-0.5 rounded-full min-w-[20px] text-center">
                    {(selectedColors.length > 0 ? 1 : 0) + (selectedCategory !== "all" ? 1 : 0)}
                  </span>
                )}
              </button>
            </div>

            {/* Clear — 2 cols */}
            <div className="md:col-span-2">
              <button
                onClick={() => { trackEvent("filter_cleared"); setSortBy("featured"); setPriceMin(PRICE_SLIDER_MIN); setPriceMax(PRICE_SLIDER_MAX); setDebouncedPriceMin(PRICE_SLIDER_MIN); setDebouncedPriceMax(PRICE_SLIDER_MAX); setSelectedColors([]); setSearchQuery(""); setSelectedCategory("all"); setCurrentPage(1); }}
                disabled={isNoFilters}
                className={`w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors ${isNoFilters ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed" : "bg-white text-[#b8923d] hover:bg-[#d6ac60]/5 border-[#d6ac60]/40 hover:border-[#d6ac60]"}`}
              >
                {!isNoFilters && <X className="w-3.5 h-3.5" />}
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Sort By */}
        <div className="flex justify-end pl-1 mb-3 relative">
          <div ref={sortDropdownRef} className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all outline-none border-none ${sortBy !== "featured" ? "bg-[#d6ac60]/5 text-[#8a6d2b]" : "bg-transparent hover:bg-gray-100/60"}`}
            >
              <ArrowUpDown size={16} />
              <span className="text-sm font-medium">Sort by{sortBy !== "featured" && <span className="hidden sm:inline"> · {currentSortLabel}</span>}</span>
              {sortBy !== "featured" && <span className="sm:hidden text-xs font-medium text-[#b8923d]">· {currentSortLabel}</span>}
              <div className="w-[1px] h-3 mx-0.5 bg-gray-400" />
              <ChevronDown size={14} className={`transition-transform ${showSortDropdown ? "rotate-180" : ""}`} />
            </button>
            {showSortDropdown && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden animate-[fade-in-up_0.15s_ease-out]">
                <div className="py-1">
                  {sortOptions.map((option) => (
                    <button key={option.value} onClick={() => { trackEvent("filter_applied", { filter_type: "sort", filter_value: option.value }); setSortBy(option.value); setCurrentPage(1); setShowSortDropdown(false); }} className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${sortBy === option.value ? "bg-[#d6ac60]/10 text-[#8a6d2b] font-semibold" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Filter Pills */}
        {(() => {
          const hasActive = searchQuery.trim() || isPriceFilterActive || selectedCategory !== "all" || selectedColors.length > 0;
          if (!hasActive) return null;
          const pills: { label: string; onRemove: () => void }[] = [];
          if (searchQuery.trim()) pills.push({ label: `"${searchQuery.trim()}"`, onRemove: () => { setSearchQuery(""); setCurrentPage(1); } });
          if (isPriceFilterActive) pills.push({ label: `${formatPrice(debouncedPriceMin)} — ${formatPrice(debouncedPriceMax)} AED`, onRemove: () => { setPriceMin(PRICE_SLIDER_MIN); setPriceMax(PRICE_SLIDER_MAX); setDebouncedPriceMin(PRICE_SLIDER_MIN); setDebouncedPriceMax(PRICE_SLIDER_MAX); setCurrentPage(1); } });
          if (selectedCategory !== "all") pills.push({ label: selectedCategory, onRemove: () => { setSelectedCategory("all"); setCurrentPage(1); } });
          selectedColors.forEach((color) => pills.push({ label: color, onRemove: () => { setSelectedColors(selectedColors.filter((c) => c !== color)); setCurrentPage(1); } }));
          return (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-sm text-gray-500 mr-1">{loading ? "Filtering..." : totalProducts > filteredProducts.length ? `Showing ${filteredProducts.length} of ${totalProducts} products` : `${filteredProducts.length} product${filteredProducts.length !== 1 ? "s" : ""}`}</span>
              <div className="w-px h-4 bg-gray-300 mr-1" />
              {pills.map((pill, i) => (
                <button key={`${pill.label}-${i}`} onClick={pill.onRemove} className="group inline-flex items-center gap-1.5 px-3 py-1 text-sm rounded-full border border-[#d6ac60]/40 bg-[#d6ac60]/5 text-[#8a6d2b] hover:bg-[#d6ac60]/15 hover:border-[#d6ac60] transition-colors">
                  {pill.label}
                  <X className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          );
        })()}

        {/* More Filters Modal */}
        <AnimatePresence>
          {showMoreFiltersModal && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMoreFiltersModal(false)} className="fixed inset-0 bg-black bg-opacity-70 z-[100]" />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-[100px] bottom-4 left-0 right-0 z-[101] flex items-center justify-center p-4 sm:p-6">
                <div ref={moreFiltersModalRef} className="bg-white rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-4xl w-full max-h-full overflow-hidden flex flex-col">
                  <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold">More Filters</h2>
                    <button onClick={() => setShowMoreFiltersModal(false)} className="text-gray-400 hover:text-[#b8923d] p-1.5 rounded-lg hover:bg-[#d6ac60]/5 transition-colors"><X className="w-5 h-5 sm:w-6 sm:h-6" /></button>
                  </div>
                  <div className="px-4 sm:px-6 py-4 sm:py-6 overflow-y-auto flex-1">
                    <div className="space-y-6 sm:space-y-8">
                      {availableCategories.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Category</h3>
                          <select value={tempSelectedCategory} onChange={(e) => setTempSelectedCategory(e.target.value)} className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60] outline-none transition-colors">
                            <option value="all">All Categories</option>
                            {availableCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                      )}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-medium text-gray-900 text-sm sm:text-base">Colors</h3>
                          {tempSelectedColors.length > 0 && <button onClick={() => setTempSelectedColors([])} className="text-xs text-[#b8923d] hover:text-[#a07e2f]">Clear ({tempSelectedColors.length})</button>}
                        </div>
                        {availableColors.length > 0 ? (
                          <>
                            <div className="relative mb-3">
                              <input type="text" placeholder="Search colors..." value={colorSearchQuery} onChange={(e) => setColorSearchQuery(e.target.value)} className="w-full px-3 py-2 pl-9 border border-gray-200 rounded-lg text-sm outline-none focus:border-[#d6ac60] focus:ring-1 focus:ring-[#d6ac60]/30" />
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            </div>
                            <div className="relative group">
                              <button onClick={() => { const c = document.getElementById("new-arrivals-color-scroll"); if (c) c.scrollBy({ left: -200, behavior: "smooth" }); }} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100" aria-label="Scroll left"><ChevronLeft className="w-4 h-4 text-gray-600" /></button>
                              <div id="new-arrivals-color-scroll" className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100" style={{ scrollbarWidth: "thin" }}>
                                {filteredColors.map((color) => (
                                  <label key={color} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border border-gray-200 flex-shrink-0 whitespace-nowrap">
                                    <input type="checkbox" checked={tempSelectedColors.includes(color)} onChange={(e) => { if (e.target.checked) setTempSelectedColors([...tempSelectedColors, color]); else setTempSelectedColors(tempSelectedColors.filter((c) => c !== color)); }} className="w-4 h-4 rounded focus:ring-2 focus:ring-[#d6ac60]/40 accent-[#d6ac60]" />
                                    <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" style={{ backgroundColor: getProductByCatgeoryColorHex(color) }} />
                                    <span className="text-sm font-medium text-gray-700">{color}</span>
                                  </label>
                                ))}
                              </div>
                              <button onClick={() => { const c = document.getElementById("new-arrivals-color-scroll"); if (c) c.scrollBy({ left: 200, behavior: "smooth" }); }} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100" aria-label="Scroll right"><ChevronRight className="w-4 h-4 text-gray-600" /></button>
                            </div>
                          </>
                        ) : <p className="text-gray-500 text-sm text-center py-4">No colors found</p>}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                    <button onClick={handleClearMoreFilters} className="text-xs sm:text-sm font-medium text-[#b8923d] hover:text-[#a07e2f] transition-colors">Clear All</button>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button onClick={() => setShowMoreFiltersModal(false)} className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors">Cancel</button>
                      <button onClick={handleApplyMoreFilters} className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-[#d6ac60] hover:bg-[#c49b4f] rounded-lg transition-colors">Apply Filters</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={`skeleton-${i}`} />)
            : filteredProducts.map((product, index) => (
                <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }}>
                  <ProductCard product={product} showAddToCart={true} showWishlist={true} />
                </motion.div>
              ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium mb-2">No products found</h3>
            <p className="text-gray-600">Please try adjusting your filters or check back later for new arrivals.</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredProducts.length > 0 && totalPages > 1 && (
          <div className="mt-12 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1} className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === 1 ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"}`}>Previous</button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const showPage = pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);
                  const showEllipsisBefore = pageNum === currentPage - 2 && currentPage > 3;
                  const showEllipsisAfter = pageNum === currentPage + 2 && currentPage < totalPages - 2;
                  if (showEllipsisBefore || showEllipsisAfter) return <span key={pageNum} className="px-2 text-gray-400">...</span>;
                  if (!showPage) return null;
                  return (
                    <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${currentPage === pageNum ? "bg-primary-500 text-white" : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"}`}>{pageNum}</button>
                  );
                })}
              </div>
              <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === totalPages ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"}`}>Next</button>
            </div>
            <p className="text-sm text-gray-500">Page {currentPage} of {totalPages} · {totalProducts} total products</p>
          </div>
        )}
      </div>
    </div>
  );
}