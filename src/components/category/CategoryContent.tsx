"use client";

import { Product } from "@/types";
import { Category } from "@/utils/categoriesApi";
import { AnimatePresence } from "framer-motion";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ProductCard from "../product/ProductCard";
import { motion } from "framer-motion";
import {
  getAvailableCategories,
  getAvailableSubcategoriesForCategoryPage,
  getProductByCatgeoryColorHex,
  kebab,
} from "@/utils/helpers";
import { sortByQuality } from "@/utils/productQualityScore";
import {
  ROOM_TYPE_MAPPING,
  roomTabs,
  subcategoryToCategory,
  subSubcategoriesMap,
} from "@/data/home";
import { ProductSkeleton } from "./ProductSkeleton";
import { trackEvent } from "@/lib/analytics";
import {
  ChevronDown,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { PaginationMeta } from "@/services/product.service";

interface ICategoryContentProps {
  productsByCategory?: Product[];
  meta?: PaginationMeta;
}
// Static room type intro descriptions extend or replace with DB values in the future
const roomTypeIntros: Record<string, string> = {
  "living-room":
    "Elevate your living room with premium sofas, elegant tables, and refined designs crafted for modern Dubai homes.",
  bedroom:
    "Create a serene bedroom with premium beds, elegant storage, and refined designs crafted for modern UAE living.",
  "dining-room":
    "Host in style with premium tables and elegant chairs crafted for refined dining spaces in Dubai homes.",
  office:
    "Create a productive workspace with premium desks, ergonomic comfort, and elegant design for modern UAE offices.",
  kitchen:
    "Upgrade your kitchen with premium cabinets, elegant storage, and refined designs crafted for modern Dubai homes.",
  entryway:
    "Create a refined entrance with elegant consoles, mirrors, and premium décor crafted for stylish Dubai homes.",
  outdoor:
    "Transform outdoor spaces with luxury lounge sets, elegant dining, and durable designs for refined Dubai living.",
  toilet:
    "Upgrade your bathroom with elegant vanities, premium storage, and refined designs crafted for modern Dubai homes.",
};

export default function CategoryContent({
  productsByCategory,
  meta,
}: ICategoryContentProps) {
  const { roomType: category, subcategory, subsubcategory } = useParams();

  const navigate = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>(
    productsByCategory || [],
  );
  const [allProducts, setAllProducts] = useState<Product[]>(
    productsByCategory || [],
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchParams.get("search") || "");
  const debouncedSearchQueryRef = useRef(searchParams.get("search") || "");
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstSearchRender = useRef(true);
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "featured");
  const _initPriceMin = parseInt(searchParams.get("priceMin") || "0", 10);
  const _initPriceMax = parseInt(searchParams.get("priceMax") || "30000", 10);
  const [priceMin, setPriceMin] = useState(_initPriceMin);
  const [priceMax, setPriceMax] = useState(_initPriceMax);
  const [debouncedPriceMin, setDebouncedPriceMin] = useState(_initPriceMin);
  const [debouncedPriceMax, setDebouncedPriceMax] = useState(_initPriceMax);
  const [draftPriceMin, setDraftPriceMin] = useState(_initPriceMin);
  const [draftPriceMax, setDraftPriceMax] = useState(_initPriceMax);
  const PRICE_SLIDER_MIN = 0;
  const PRICE_SLIDER_MAX = 30000;
  const [selectedColors, setSelectedColors] = useState<string[]>(
    searchParams.get("colors") ? searchParams.get("colors")!.split(",").filter(Boolean) : [],
  );
  const [filterFabric, setFilterFabric] = useState(searchParams.get("fabric") === "true");
  const [loading, setLoading] = useState(!(productsByCategory && productsByCategory.length > 0));
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [availableColors, setAvailableColors] = useState<string[]>([]);

  // Pure server-side pagination: Server fetches and displays 100 items per page
  const pageFromUrl = parseInt(searchParams.get("page") || "1", 10);
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [itemsPerPage] = useState(24);

  // Server-side pagination metadata
  const [totalProducts, setTotalProducts] = useState(meta?.total ?? 0);
  const [totalPages, setTotalPages] = useState(meta?.totalPages ?? 0);
  const [hasMore, setHasMore] = useState(meta?.hasMore ?? false);

  // New filter states
  const [selectedRoomType, setSelectedRoomType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState("all");
  const [showMoreFiltersModal, setShowMoreFiltersModal] = useState(false);
  const [colorSearchQuery, setColorSearchQuery] = useState("");
  const [tempSelectedColors, setTempSelectedColors] = useState<string[]>([]);
  const [tempFilterFabric, setTempFilterFabric] = useState(false);
  const [tempSortBy, setTempSortBy] = useState("featured");
  const [tempSelectedCategory, setTempSelectedCategory] = useState("all");
  const [tempSelectedSubcategory, setTempSelectedSubcategory] = useState("all");
  const [tempSelectedSubSubcategory, setTempSelectedSubSubcategory] =
    useState("all");

  const skipNextFilterSync = useRef(false);
  const moreFiltersModalRef = useRef<HTMLDivElement>(null);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const [showRoomTypeDropdown, setShowRoomTypeDropdown] = useState(false);
  const roomTypeDropdownRef = useRef<HTMLDivElement>(null);
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const priceDropdownRef = useRef<HTMLDivElement>(null);

  // Get available categories based on selected room type
  const tempAvailableCategories = getAvailableCategories(selectedRoomType);

  // Get available subcategories
  const tempAvailableSubcategories = getAvailableSubcategoriesForCategoryPage(
    selectedRoomType,
    tempSelectedCategory,
    roomTabs,
    subcategoryToCategory,
  );

  const tempAvailableSubSubcategories =
    tempSelectedSubcategory !== "all"
      ? subSubcategoriesMap[tempSelectedSubcategory] || []
      : [];

  // Transform API product to match Product interface
  const transformProduct = (apiProduct: any): Product => {
    let productColors = [];

    if (apiProduct.color && typeof apiProduct.color === "string") {
      const colorString = apiProduct.color.trim();
      if (colorString) {
        productColors = colorString
          .split(",")
          .map((color: string) => color.trim())
          .filter((color: string) => color.length > 0);
      }
    } else if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
      productColors = apiProduct.colors;
    } else if (
      apiProduct.available_colors &&
      Array.isArray(apiProduct.available_colors)
    ) {
      productColors = apiProduct.available_colors;
    }

    productColors = productColors
      .filter((color: string) => color && color.toString().trim())
      .map((color: string) => {
        let cleanColor = color.toString();
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        return cleanColor.trim();
      })
      .filter((color: string) => color.length > 0);

    const primaryImageUrl =
      apiProduct.front_png ||
      apiProduct.front_image_url ||
      apiProduct.image_url ||
      apiProduct.front_png?.image_url;

    const additionalImages = [
      apiProduct.side_image_url,
      apiProduct.detail_image_url,
      apiProduct.lifestyle_image_url,
      apiProduct.angle_2_image,
      apiProduct.angle_3_image,
      apiProduct.lifestyle_image,
      ...(apiProduct.additional_images || []),
    ].filter(Boolean);

    return {
      id: apiProduct.id,
      slug: apiProduct.slug,
      name: apiProduct.name,
      brand: apiProduct.brand || "Unknown Brand",
      front_png: primaryImageUrl || "",
      additional_images: additionalImages,
      designer: apiProduct.brand || "Unknown Designer",
      price: apiProduct.price,
      originalPrice: apiProduct.retail_price,
      retail_price: apiProduct.retail_price,
      vat_percent: apiProduct.vat_percent,
      discount: apiProduct.discount,
      currency: "AED",
      images: [primaryImageUrl, ...additionalImages].filter(Boolean),
      colors: productColors.map((color: string) => ({
        name: color,
        hex: getProductByCatgeoryColorHex(color),
      })),
      category: apiProduct.category?.toLowerCase() || "furniture",
      subcategory: apiProduct.subcategory || "",
      rating: apiProduct.rating ?? 0,
      reviews: apiProduct.review_count ?? apiProduct.reviews ?? 0,
      stock: apiProduct.stock_quantity || apiProduct.total_inventory || 0,
      description: apiProduct.description || "",
      inStock:
        (apiProduct.stock_quantity || apiProduct.total_inventory || 0) > 0,
      featured: apiProduct.featured ?? false,
      isNew: apiProduct.new_in || apiProduct.is_on_sale || false,
      stockQuantity:
        apiProduct.stock_quantity || apiProduct.total_inventory || 0,
      materials: apiProduct.materials || "",
      dimensions: {
        length: apiProduct.dimensions_l || 0,
        width: apiProduct.dimensions_w || 0,
        height: apiProduct.dimensions_h || 0,
      },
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
      bestsellerRank: apiProduct.bestseller_rank,
      totalOrders: apiProduct.total_orders,
      totalQuantitySold: apiProduct.total_quantity_sold,
    };
  };

  // Keep state in sync with SSR props (on URL navigation)
  useEffect(() => {
    const rawProducts = productsByCategory || [];
    const mapped = rawProducts.map((p: any) => transformProduct(p));
    const currentSort = searchParams.get("sort") || "featured";
    const nextProducts =
      currentSort === "featured" ? sortByQuality(mapped) : mapped;
  
    setAllProducts(nextProducts);
    setFilteredProducts(nextProducts);
    setLoading(false);

    setTotalProducts(meta?.total ?? nextProducts.length);
    setTotalPages(meta?.totalPages ?? 0);
    setHasMore(meta?.hasMore ?? false);
  }, [productsByCategory, meta]);


  // Initialize room type, category, subcategory, and subsubcategory from URL
  useEffect(() => {
    if (category && category !== "all" && category !== "new") {
      const categoryValue = Array.isArray(category)
        ? category[0]
        : category || "all";
      setSelectedRoomType(categoryValue);
    } else {
      setSelectedRoomType("all");
    }

    if (subcategory) {
      const subcategoryValue = Array.isArray(subcategory)
        ? subcategory[0]
        : subcategory;

      const displaySubcategory = subcategoryValue
        .split("-")
        .map((word: string) =>
          word === "and" ? "&" : word.charAt(0).toUpperCase() + word.slice(1),
        )
        .join(" ");
      setSelectedSubcategory(displaySubcategory);

      // Auto-set category based on the subcategory
      const categoryForSubcat = subcategoryToCategory[displaySubcategory];
      if (categoryForSubcat) {
        setSelectedCategory(categoryForSubcat);
      } else {
        setSelectedCategory("all");
      }
    } else {
      setSelectedSubcategory("all");
      // selectedCategory intentionally not reset here preserved from URL search params
    }

    if (subsubcategory) {
      const subSubCategoryValue = Array.isArray(subsubcategory)
        ? subsubcategory[0]
        : subsubcategory;

      const displaySubSubcategory = subSubCategoryValue
        .split("-")
        .map((word: string) =>
          word === "and" ? "&" : word.charAt(0).toUpperCase() + word.slice(1),
        )
        .join(" ");
      setSelectedSubSubcategory(displaySubSubcategory);
    } else {
      setSelectedSubSubcategory("all");
    }
  }, [category, subcategory, subsubcategory]);


  // Handle room type change
  const handleRoomTypeChange = (newRoomType: string) => {
    trackEvent("filter_applied", {
      filter_type: "room_type",
      filter_value: newRoomType,
    });
    setSelectedRoomType(newRoomType);
    setSelectedSubcategory("all");
    setSelectedCategory("all");
    setCurrentPage(1);

    // Update URL
    skipNextFilterSync.current = true;
    navigate.push(`/category/${newRoomType}`);
  };

  // Sync all filter state → URL via replace (no new history entry)
  useEffect(() => {
    // Skip when a subcategory/path navigation is in progress to avoid conflicts
    if (skipNextFilterSync.current) {
      skipNextFilterSync.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (debouncedSearchQuery) params.set("search", debouncedSearchQuery);
    if (sortBy !== "featured") params.set("sort", sortBy);
    if (debouncedPriceMin > PRICE_SLIDER_MIN) params.set("priceMin", debouncedPriceMin.toString());
    if (debouncedPriceMax < PRICE_SLIDER_MAX) params.set("priceMax", debouncedPriceMax.toString());
    if (selectedColors.length > 0) params.set("colors", selectedColors.join(","));
    if (filterFabric) params.set("fabric", "true");
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (currentPage > 1) params.set("page", currentPage.toString());
    const qs = params.toString();
    setLoading(true);
    navigate.replace(`${pathname}${qs ? `?${qs}` : ""}`);
  }, [sortBy, debouncedPriceMin, debouncedPriceMax, selectedColors, filterFabric, selectedCategory, currentPage, debouncedSearchQuery, pathname]);

  // Sync currentPage and searchQuery from URL (handles browser back/forward)
  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "1", 10);
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
    const urlSearch = searchParams.get("search") || "";
    // Only reset the live input when the URL's search value genuinely changed
    // (back/forward navigation). If another filter updated the URL while the
    // user is mid-typing, urlSearch still equals the last committed value so
    // we leave searchQuery untouched.
    if (urlSearch !== debouncedSearchQueryRef.current) {
      setSearchQuery(urlSearch);
      setDebouncedSearchQuery(urlSearch);
      debouncedSearchQueryRef.current = urlSearch;
    }
  }, [searchParams]);

  // Debounce search: only commit to debouncedSearchQuery (and reset page) 500ms after the user stops typing
  useEffect(() => {
    if (isFirstSearchRender.current) {
      isFirstSearchRender.current = false;
      return;
    }
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      debouncedSearchQueryRef.current = searchQuery;
      setCurrentPage(1);
    }, 500);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery]);

  // Extract available colors from products (exclude fabric products they don't have meaningful color names)
  useEffect(() => {
    if (allProducts.length > 0) {
      const colors = new Set<string>();
      allProducts.forEach((product) => {
        if (product.is_fabric) return;
        if (product.colors && Array.isArray(product.colors)) {
          product.colors.forEach((colorObj) => {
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
  }, [allProducts]);

  // CLIENT-SIDE FILTERING REMOVED - Now handled by server-side filtering
  // All filters (price, color, search, sorting) are sent to the API
  // The API returns pre-filtered and sorted results, so no client-side processing needed

  // Pure server-side pagination: Display all products from the current page
  const currentProducts = filteredProducts;

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreFiltersModalRef.current &&
        !moreFiltersModalRef.current.contains(event.target as Node)
      ) {
        setShowMoreFiltersModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        roomTypeDropdownRef.current &&
        !roomTypeDropdownRef.current.contains(event.target as Node)
      ) {
        setShowRoomTypeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        priceDropdownRef.current &&
        !priceDropdownRef.current.contains(event.target as Node)
      ) {
        setShowPriceDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync draft state to committed values each time the popover opens,
  // so a user who closed without applying doesn't see stale draft values.
  useEffect(() => {
    if (showPriceDropdown) {
      setDraftPriceMin(priceMin);
      setDraftPriceMax(priceMax);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPriceDropdown]);

  const isPriceFilterActive = priceMin > PRICE_SLIDER_MIN || priceMax < PRICE_SLIDER_MAX;

  const formatPrice = (value: number) => {
    return value.toLocaleString("en-AE");
  };

  const roomTypeOptions = [
    { key: "all", label: "All Rooms" },
    ...Object.entries(ROOM_TYPE_MAPPING).map(([key, value]) => ({ key, label: value })),
  ];

  const currentRoomTypeLabel = roomTypeOptions.find((o) => o.key === selectedRoomType)?.label || "All Rooms";

  const sortOptions = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Newest" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
  ];

  const currentSortLabel = sortOptions.find((o) => o.value === sortBy)?.label || "Featured";

  // Handle more filters apply
  const handleApplyMoreFilters = () => {
    trackEvent("filter_applied", {
      filter_type: "advanced",
      colors: tempSelectedColors,
      sort: tempSortBy,
      category: tempSelectedCategory,
      subcategory: tempSelectedSubcategory,
    });
    setSelectedColors(tempSelectedColors);
    setFilterFabric(tempFilterFabric);
    setSortBy(tempSortBy);
    setSelectedCategory(tempSelectedCategory);
    setSelectedSubcategory(tempSelectedSubcategory);
    setSelectedSubSubcategory(tempSelectedSubSubcategory);
    setCurrentPage(1);

    // Build query string with all current filter values so they survive the navigation
    const filterParams = new URLSearchParams();
    if (tempSelectedColors.length > 0) filterParams.set("colors", tempSelectedColors.join(","));
    if (tempFilterFabric) filterParams.set("fabric", "true");
    if (tempSortBy !== "featured") filterParams.set("sort", tempSortBy);
    if (debouncedPriceMin > PRICE_SLIDER_MIN) filterParams.set("priceMin", debouncedPriceMin.toString());
    if (debouncedPriceMax < PRICE_SLIDER_MAX) filterParams.set("priceMax", debouncedPriceMax.toString());
    if (debouncedSearchQuery) filterParams.set("search", debouncedSearchQuery);
    const filterQs = filterParams.toString();

    // Navigate to the correct path, including filter params in the URL
    skipNextFilterSync.current = true;
    if (tempSelectedSubcategory === "all") {
      navigate.push(`/category/${selectedRoomType}${filterQs ? `?${filterQs}` : ""}`);
    } else if (tempSelectedSubSubcategory === "all") {
      const kebabSubcat = kebab(tempSelectedSubcategory);
      navigate.push(`/category/${selectedRoomType}/${kebabSubcat}${filterQs ? `?${filterQs}` : ""}`);
    } else {
      const kebabSubcat = kebab(tempSelectedSubcategory);
      const kebabSubSubcat = kebab(tempSelectedSubSubcategory);
      navigate.push(
        `/category/${selectedRoomType}/${kebabSubcat}/${kebabSubSubcat}${filterQs ? `?${filterQs}` : ""}`,
      );
    }

    setShowMoreFiltersModal(false);
  };

  // Handle more filters clear
  const handleClearMoreFilters = () => {
    setTempSelectedColors([]);
    setTempFilterFabric(false);
    setTempSortBy("featured");
    setTempSelectedCategory("all");
    setTempSelectedSubcategory("all");
    setTempSelectedSubSubcategory("all");
  };

  // Open more filters modal
  const handleOpenMoreFilters = () => {
    setTempSelectedColors([...selectedColors]);
    setTempFilterFabric(filterFabric);
    setTempSortBy(sortBy);
    setTempSelectedCategory(selectedCategory);
    setTempSelectedSubcategory(selectedSubcategory);
    setTempSelectedSubSubcategory(selectedSubSubcategory);
    setColorSearchQuery("");
    setShowMoreFiltersModal(true);
  };

  // Filter colors based on search
  const filteredColors = availableColors.filter((color) =>
    color.toLowerCase().includes(colorSearchQuery.toLowerCase()),
  );

  const getCategoryDisplayName = () => {
    if (selectedRoomType === "all") {
      return "All Products";
    }
    if (selectedRoomType && ROOM_TYPE_MAPPING[selectedRoomType]) {
      return ROOM_TYPE_MAPPING[selectedRoomType];
    }
    if (currentCategory) {
      return currentCategory.name;
    }
    return selectedRoomType
      ? selectedRoomType
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase())
      : "Products";
  };

  const getSubcategoryDisplayName = () => {
    if (selectedSubcategory && selectedSubcategory !== "all") {
      return selectedSubcategory;
    }
    return null;
  };

  return (
    <div className="py-12 bg-primary-50">
      <div className="container-custom">
        {/* Title */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-hatton text-4xl md:text-5xl mb-4">
            {getSubcategoryDisplayName() || getCategoryDisplayName()}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {selectedRoomType === "all"
              ? "Explore our complete collection of exceptional furniture and home decor pieces from all room types and categories."
              : !subcategory && roomTypeIntros[selectedRoomType as string]
              ? roomTypeIntros[selectedRoomType as string]
              : `Discover our curated collection of exceptional ${(
                  getSubcategoryDisplayName() || getCategoryDisplayName()
                ).toLowerCase()} pieces, each handpicked for its outstanding design and quality craftsmanship.`}
          </p>
        </motion.div>

        {/* FILTERS SECTION */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm mb-2">
          {/* Main Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4">
            {/* Search - 4 columns */}
            <div className="sm:col-span-2 md:col-span-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim()) {
                      trackEvent("product_searched", {
                        query: e.target.value.trim(),
                      });
                    }
                  }}
                  className={`w-full px-4 py-2.5 pl-10 border rounded-lg outline-none transition-colors ${
                    searchQuery.trim()
                      ? "border-[#d6ac60] ring-1 ring-[#d6ac60]/30"
                      : "border-gray-300"
                  } focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60]`}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />
              </div>
            </div>

            {/* Room Type - Custom Dropdown - 2 columns */}
            <div className="md:col-span-2" ref={roomTypeDropdownRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowRoomTypeDropdown(!showRoomTypeDropdown)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-lg outline-none transition-colors text-sm ${
                    selectedRoomType !== "all"
                      ? "border-[#d6ac60] ring-1 ring-[#d6ac60]/30 text-gray-900"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className={`truncate ${selectedRoomType !== "all" ? "font-medium" : ""}`}>{currentRoomTypeLabel}</span>
                  <ChevronDown size={16} className={`shrink-0 text-gray-400 transition-transform ${showRoomTypeDropdown ? "rotate-180" : ""}`} />
                </button>

                {showRoomTypeDropdown && (
                  <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden max-h-64 overflow-y-auto animate-[fade-in-up_0.15s_ease-out]">
                    <div className="py-1">
                      {roomTypeOptions.map((option) => (
                        <button
                          key={option.key}
                          onClick={() => {
                            handleRoomTypeChange(option.key);
                            setShowRoomTypeDropdown(false);
                          }}
                          className={`w-full flex items-center justify-between text-left px-4 py-2.5 text-sm transition-colors ${
                            selectedRoomType === option.key
                              ? "bg-[#d6ac60]/10 text-[#8a6d2b] font-semibold"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          }`}
                        >
                          {option.label}
                          {selectedRoomType === option.key && (
                            <Check size={16} className="text-[#d6ac60]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Price Range Dropdown - 3 columns */}
            <div className="md:col-span-3" ref={priceDropdownRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowPriceDropdown(!showPriceDropdown)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-lg outline-none transition-colors text-sm ${
                    isPriceFilterActive
                      ? "border-[#d6ac60] ring-1 ring-[#d6ac60]/30 text-gray-900"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className={`truncate ${isPriceFilterActive ? "font-medium" : ""}`}>
                    {isPriceFilterActive
                      ? `AED ${formatPrice(priceMin)} – ${formatPrice(priceMax)}`
                      : "Price"}
                  </span>
                  <ChevronDown size={16} className={`shrink-0 text-gray-400 transition-transform ${showPriceDropdown ? "rotate-180" : ""}`} />
                </button>

                {showPriceDropdown && (
                  <div className="absolute left-0 top-full mt-2 min-w-[280px] w-full bg-white border border-gray-100 rounded-lg shadow-xl z-50 p-4 animate-[fade-in-up_0.15s_ease-out]">
                    {/* Caret pointing up toward the trigger button */}
                    <div className="absolute -top-1.5 left-4 w-3 h-3 bg-white border-l border-t border-gray-100 rotate-45" />
                    {/* Heading */}
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">Price range</p>
                    {/* Dual-thumb slider */}
                    <div className="relative h-5 flex items-center mb-4">
                      <div className="absolute inset-x-0 h-1.5 bg-gray-200 rounded-full" />
                      <div
                        className="absolute h-1.5 bg-[#d6ac60] rounded-full"
                        style={{
                          left: `${(draftPriceMin / PRICE_SLIDER_MAX) * 100}%`,
                          right: `${100 - (draftPriceMax / PRICE_SLIDER_MAX) * 100}%`,
                        }}
                      />
                      <input
                        type="range"
                        min={PRICE_SLIDER_MIN}
                        max={PRICE_SLIDER_MAX}
                        step={100}
                        value={draftPriceMin}
                        onChange={(e) => {
                          setDraftPriceMin(Math.min(Number(e.target.value), draftPriceMax - 100));
                        }}
                        className="price-range-thumb absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-none z-10"
                      />
                      <input
                        type="range"
                        min={PRICE_SLIDER_MIN}
                        max={PRICE_SLIDER_MAX}
                        step={100}
                        value={draftPriceMax}
                        onChange={(e) => {
                          setDraftPriceMax(Math.max(Number(e.target.value), draftPriceMin + 100));
                        }}
                        className="price-range-thumb absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-none z-20"
                      />
                    </div>
                    {/* Min / Max inputs with AED prefix */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative flex-1">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none select-none font-medium">AED</span>
                        <input
                          type="number"
                          min={PRICE_SLIDER_MIN}
                          max={draftPriceMax - 100}
                          value={draftPriceMin}
                          onChange={(e) => {
                            setDraftPriceMin(Math.max(PRICE_SLIDER_MIN, Math.min(Number(e.target.value) || 0, draftPriceMax - 100)));
                          }}
                          className="w-full pl-10 pr-2 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 outline-none focus:border-[#d6ac60] focus:ring-1 focus:ring-[#d6ac60]/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                      <span className="text-sm text-gray-400 shrink-0">–</span>
                      <div className="relative flex-1">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none select-none font-medium">AED</span>
                        <input
                          type="number"
                          min={draftPriceMin + 100}
                          max={PRICE_SLIDER_MAX}
                          value={draftPriceMax}
                          onChange={(e) => {
                            setDraftPriceMax(Math.min(PRICE_SLIDER_MAX, Math.max(Number(e.target.value) || 0, draftPriceMin + 100)));
                          }}
                          className="w-full pl-10 pr-2 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 outline-none focus:border-[#d6ac60] focus:ring-1 focus:ring-[#d6ac60]/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>
                    {/* Apply / Reset */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPriceMin(draftPriceMin);
                          setPriceMax(draftPriceMax);
                          setDebouncedPriceMin(draftPriceMin);
                          setDebouncedPriceMax(draftPriceMax);
                          setCurrentPage(1);
                          setShowPriceDropdown(false);
                        }}
                        className="flex-1 py-2 rounded-lg text-white text-sm font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: "#d6ac60" }}
                      >
                        Apply
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftPriceMin(PRICE_SLIDER_MIN);
                          setDraftPriceMax(PRICE_SLIDER_MAX);
                          setPriceMin(PRICE_SLIDER_MIN);
                          setPriceMax(PRICE_SLIDER_MAX);
                          setDebouncedPriceMin(PRICE_SLIDER_MIN);
                          setDebouncedPriceMax(PRICE_SLIDER_MAX);
                          setCurrentPage(1);
                        }}
                        className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* More Filters Button - 2 columns */}
            <div className="md:col-span-2">
              <button
                onClick={handleOpenMoreFilters}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors border whitespace-nowrap ${
                  selectedColors.length > 0 ||
                  filterFabric ||
                  selectedCategory !== "all" ||
                  selectedSubcategory !== "all" ||
                  selectedSubSubcategory !== "all"
                    ? "border-[#d6ac60] bg-[#d6ac60]/5 text-[#b8923d] hover:bg-[#d6ac60]/10"
                    : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                More Filters
                {(selectedColors.length > 0 ||
                  filterFabric ||
                  selectedCategory !== "all" ||
                  selectedSubcategory !== "all" ||
                  selectedSubSubcategory !== "all") && (
                  <span className="bg-[#d6ac60] text-white text-xs px-2 py-0.5 rounded-full min-w-[20px] text-center">
                    {[
                      selectedColors.length > 0 ? 1 : 0,
                      filterFabric ? 1 : 0,
                      selectedCategory !== "all" ? 1 : 0,
                      selectedSubcategory !== "all" ? 1 : 0,
                      selectedSubSubcategory !== "all" ? 1 : 0,
                    ].reduce((a, b) => a + b, 0)}
                  </span>
                )}
              </button>
            </div>

            {/* Clear Filters Button - Always visible */}
            <div className="md:col-span-1">
              <button
                onClick={() => {
                  trackEvent("filter_cleared");
                  setSortBy("featured");
                  setPriceMin(PRICE_SLIDER_MIN);
                  setPriceMax(PRICE_SLIDER_MAX);
                  setDebouncedPriceMin(PRICE_SLIDER_MIN);
                  setDebouncedPriceMax(PRICE_SLIDER_MAX);
                  setDraftPriceMin(PRICE_SLIDER_MIN);
                  setDraftPriceMax(PRICE_SLIDER_MAX);
                  setSelectedColors([]);
                  setFilterFabric(false);
                  setSearchQuery("");
                  setDebouncedSearchQuery("");
                  debouncedSearchQueryRef.current = "";
                  setSelectedRoomType("all");
                  setSelectedCategory("all");
                  setSelectedSubcategory("all");
                  setSelectedSubSubcategory("all");
                  setCurrentPage(1);
                  navigate.push("/category/all");
                }}
                disabled={
                  sortBy === "featured" &&
                  !isPriceFilterActive &&
                  selectedColors.length === 0 &&
                  !filterFabric &&
                  !searchQuery.trim() &&
                  selectedRoomType === "all" &&
                  selectedCategory === "all" &&
                  selectedSubcategory === "all" &&
                  selectedSubSubcategory === "all"
                }
                className={`w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  sortBy === "featured" &&
                  !isPriceFilterActive &&
                  selectedColors.length === 0 &&
                  !filterFabric &&
                  !searchQuery.trim() &&
                  selectedRoomType === "all" &&
                  selectedCategory === "all" &&
                  selectedSubcategory === "all" &&
                  selectedSubSubcategory === "all"
                    ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-[#b8923d] hover:bg-[#d6ac60]/5 border-[#d6ac60]/40 hover:border-[#d6ac60]"
                }`}
              >
                <X className={`w-3.5 h-3.5 shrink-0 ${
                  sortBy === "featured" &&
                  !isPriceFilterActive &&
                  selectedColors.length === 0 &&
                  !filterFabric &&
                  !searchQuery.trim() &&
                  selectedRoomType === "all" &&
                  selectedCategory === "all" &&
                  selectedSubcategory === "all" &&
                  selectedSubSubcategory === "all"
                    ? "opacity-30"
                    : ""
                }`} />
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Sort BY Filter */}
        <div className="flex justify-end pl-1 mb-3 relative">
          <div ref={sortDropdownRef} className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all outline-none border-none ${
                sortBy !== "featured"
                  ? "bg-[#d6ac60]/5 text-[#8a6d2b]"
                  : "bg-transparent hover:bg-gray-100/60"
              }`}
            >
              <ArrowUpDown size={16} />
              <span className="text-sm font-medium">
                Sort by{sortBy !== "featured" && <span className="hidden sm:inline"> · {currentSortLabel}</span>}
              </span>
              {sortBy !== "featured" && (
                <span className="sm:hidden text-xs font-medium text-[#b8923d]">
                  · {currentSortLabel}
                </span>
              )}
              <div className="w-[1px] h-3 mx-0.5 bg-gray-400" />
              <ChevronDown size={14} className={`transition-transform ${showSortDropdown ? "rotate-180" : ""}`} />
            </button>

            {showSortDropdown && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden animate-[fade-in-up_0.15s_ease-out]">
                <div className="py-1">
                  {sortOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        trackEvent("filter_applied", {
                          filter_type: "sort",
                          filter_value: option.value,
                        });
                        setSortBy(option.value);
                        setCurrentPage(1);
                        setShowSortDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                        sortBy === option.value
                          ? "bg-[#d6ac60]/10 text-[#8a6d2b] font-semibold"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Filter Summary */}
        {(() => {
          const hasActiveFilters =
            debouncedSearchQuery.trim() ||
            selectedRoomType !== "all" ||
            isPriceFilterActive ||
            selectedCategory !== "all" ||
            selectedSubcategory !== "all" ||
            selectedSubSubcategory !== "all" ||
            selectedColors.length > 0 ||
            filterFabric;

          if (!hasActiveFilters) return null;

          const pills: { label: string; onRemove: () => void }[] = [];

          if (debouncedSearchQuery.trim()) {
            pills.push({
              label: `"${debouncedSearchQuery.trim()}"`,
              onRemove: () => { setSearchQuery(""); setDebouncedSearchQuery(""); debouncedSearchQueryRef.current = ""; setCurrentPage(1); },
            });
          }
          if (selectedRoomType !== "all") {
            pills.push({
              label: ROOM_TYPE_MAPPING[selectedRoomType] || selectedRoomType,
              onRemove: () => {
                handleRoomTypeChange("all");
              },
            });
          }
          if (isPriceFilterActive) {
            pills.push({
              label: `AED ${formatPrice(debouncedPriceMin)} – ${formatPrice(debouncedPriceMax)}`,
              onRemove: () => {
                setPriceMin(PRICE_SLIDER_MIN);
                setPriceMax(PRICE_SLIDER_MAX);
                setDebouncedPriceMin(PRICE_SLIDER_MIN);
                setDebouncedPriceMax(PRICE_SLIDER_MAX);
                setDraftPriceMin(PRICE_SLIDER_MIN);
                setDraftPriceMax(PRICE_SLIDER_MAX);
                setCurrentPage(1);
              },
            });
          }
          if (selectedCategory !== "all") {
            pills.push({
              label: selectedCategory,
              onRemove: () => {
                setSelectedCategory("all");
                setSelectedSubcategory("all");
                setSelectedSubSubcategory("all");
                setCurrentPage(1);
                navigate.push(`/category/${selectedRoomType}`);
              },
            });
          }
          if (selectedSubcategory !== "all") {
            pills.push({
              label: selectedSubcategory,
              onRemove: () => {
                setSelectedSubcategory("all");
                setSelectedSubSubcategory("all");
                setCurrentPage(1);
                navigate.push(`/category/${selectedRoomType}`);
              },
            });
          }
          if (selectedSubSubcategory !== "all") {
            pills.push({
              label: selectedSubSubcategory,
              onRemove: () => {
                setSelectedSubSubcategory("all");
                setCurrentPage(1);
                const kebabSubcat = kebab(selectedSubcategory);
                navigate.push(`/category/${selectedRoomType}/${kebabSubcat}`);
              },
            });
          }
          if (filterFabric) {
            pills.push({
              label: "Sample",
              onRemove: () => {
                setFilterFabric(false);
                setCurrentPage(1);
              },
            });
          }
          selectedColors.forEach((color) => {
            pills.push({
              label: color,
              onRemove: () => {
                setSelectedColors(selectedColors.filter((c) => c !== color));
                setCurrentPage(1);
              },
            });
          });

          return (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-sm text-gray-500 mr-1">
                {loading
                  ? "Filtering..."
                  : totalProducts > filteredProducts.length
                    ? `Showing ${filteredProducts.length} of ${totalProducts} products`
                    : `${filteredProducts.length} product${filteredProducts.length !== 1 ? "s" : ""}`}
              </span>
              <div className="w-px h-4 bg-gray-300 mr-1" />
              {pills.map((pill, i) => (
                <button
                  key={`${pill.label}-${i}`}
                  onClick={pill.onRemove}
                  className="group inline-flex items-center gap-1.5 px-3 py-1 text-sm rounded-full border border-[#d6ac60]/40 bg-[#d6ac60]/5 text-[#8a6d2b] hover:bg-[#d6ac60]/15 hover:border-[#d6ac60] transition-colors"
                >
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
                <div
                  ref={moreFiltersModalRef}
                  className="bg-white rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-4xl w-full max-h-full overflow-hidden flex flex-col"
                >
                  {/* Header */}
                  <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold">
                      More Filters
                    </h2>
                    <button
                      onClick={() => setShowMoreFiltersModal(false)}
                      className="text-gray-400 hover:text-[#b8923d] p-1.5 rounded-lg hover:bg-[#d6ac60]/5 transition-colors"
                    >
                      <X className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="px-4 sm:px-6 py-4 sm:py-6 overflow-y-auto flex-1">
                    <div className="space-y-6 sm:space-y-8">
                      {/* Category Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">
                          Category
                        </h3>
                        <select
                          value={tempSelectedCategory}
                          onChange={(e) => {
                            setTempSelectedCategory(e.target.value);
                            setTempSelectedSubcategory("all");
                            setTempSelectedSubSubcategory("all");
                          }}
                          disabled={selectedRoomType === "all" || tempAvailableCategories.length === 0}
                          className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60] outline-none transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          <option value="all">
                            {selectedRoomType === "all" ? "— Select a room type first —" : "All Categories"}
                          </option>
                          {tempAvailableCategories.map((cat) => (
                            <option key={cat.id} value={cat.name}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                        {selectedRoomType === "all" && (
                          <p className="mt-2 text-xs text-gray-400">
                            Close this panel and use the{" "}
                            <span className="font-medium text-gray-500">Room Type</span>{" "}
                            dropdown in the filter bar to select a room first.
                          </p>
                        )}
                      </div>

                      {/* Subcategory Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">
                          Subcategory
                        </h3>
                        <select
                          value={tempSelectedSubcategory}
                          onChange={(e) => {
                            setTempSelectedSubcategory(e.target.value);
                            setTempSelectedSubSubcategory("all");
                          }}
                          disabled={selectedRoomType === "all" || tempAvailableSubcategories.length === 0}
                          className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60] outline-none transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          <option value="all">
                            {selectedRoomType === "all" ? "Select a room type first" : tempAvailableSubcategories.length === 0 ? "Select a category first" : "All Subcategories"}
                          </option>
                          {tempAvailableSubcategories.map((subcat) => (
                            <option key={subcat} value={subcat}>
                              {subcat}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* SubSubcategory Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">
                          Sub-Subcategory
                        </h3>
                        <select
                          value={tempSelectedSubSubcategory}
                          onChange={(e) =>
                            setTempSelectedSubSubcategory(e.target.value)
                          }
                          disabled={tempSelectedSubcategory === "all" || tempAvailableSubSubcategories.length === 0}
                          className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60] outline-none transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          <option value="all">
                            {tempSelectedSubcategory === "all" ? "Select a subcategory first" : tempAvailableSubSubcategories.length === 0 ? "No sub-subcategories available" : "All Sub-Subcategories"}
                          </option>
                          {tempAvailableSubSubcategories.map(
                            (subsubcat) => (
                              <option key={subsubcat} value={subsubcat}>
                                {subsubcat}
                              </option>
                            ),
                          )}
                        </select>
                      </div>

                      {/* Colors Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">
                          Colors
                        </h3>

                        {/* Sample (Fabric) Option */}
                        <div className="mb-3">
                          <label className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border border-gray-200 w-fit">
                            <input
                              type="checkbox"
                              checked={tempFilterFabric}
                              onChange={(e) => setTempFilterFabric(e.target.checked)}
                              className="w-4 h-4 rounded focus:ring-2 focus:ring-[#d6ac60]/40 accent-[#d6ac60]"
                            />
                            <span className="text-sm font-medium text-gray-700">Sample</span>
                          </label>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mb-4">
                          <input
                            type="text"
                            placeholder="Search colors..."
                            value={colorSearchQuery}
                            onChange={(e) =>
                              setColorSearchQuery(e.target.value)
                            }
                            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 pl-9 sm:pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#d6ac60]/40 focus:border-[#d6ac60] outline-none transition-colors"
                          />
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        </div>

                        {/* Horizontal Scrollable Color Row */}
                        <div className="relative">
                          {filteredColors.length > 0 ? (
                            <div className="relative group">
                              {/* Left Arrow */}
                              <button
                                onClick={() => {
                                  const container = document.getElementById(
                                    "color-scroll-container",
                                  );
                                  if (container)
                                    container.scrollBy({
                                      left: -200,
                                      behavior: "smooth",
                                    });
                                }}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                aria-label="Scroll left"
                              >
                                <ChevronLeft className="w-4 h-4 text-gray-600" />
                              </button>

                              {/* Scrollable Container */}
                              <div
                                id="color-scroll-container"
                                className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                                style={{ scrollbarWidth: "thin" }}
                              >
                                {filteredColors.map((color) => (
                                  <label
                                    key={color}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border border-gray-200 flex-shrink-0 whitespace-nowrap"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={tempSelectedColors.includes(
                                        color,
                                      )}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setTempSelectedColors([
                                            ...tempSelectedColors,
                                            color,
                                          ]);
                                        } else {
                                          setTempSelectedColors(
                                            tempSelectedColors.filter(
                                              (c) => c !== color,
                                            ),
                                          );
                                        }
                                      }}
                                      className="w-4 h-4 rounded focus:ring-2 focus:ring-[#d6ac60]/40 accent-[#d6ac60]"
                                    />
                                    <div
                                      className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0"
                                      style={{
                                        backgroundColor:
                                          getProductByCatgeoryColorHex(color),
                                      }}
                                    />
                                    <span className="text-sm font-medium text-gray-700">
                                      {color}
                                    </span>
                                  </label>
                                ))}
                              </div>

                              {/* Right Arrow */}
                              <button
                                onClick={() => {
                                  const container = document.getElementById(
                                    "color-scroll-container",
                                  );
                                  if (container)
                                    container.scrollBy({
                                      left: 200,
                                      behavior: "smooth",
                                    });
                                }}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                aria-label="Scroll right"
                              >
                                <ChevronRight className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>
                          ) : (
                            <p className="text-gray-500 text-sm text-center py-4">
                              No colors found
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                    <button
                      onClick={handleClearMoreFilters}
                      className="text-xs sm:text-sm font-medium text-[#b8923d] hover:text-[#a07e2f] transition-colors"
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
                        className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-[#d6ac60] hover:bg-[#c49b4f] rounded-lg transition-colors"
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

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }, (_, index) => (
                <ProductSkeleton key={`skeleton-${index}`} />
              ))
            : currentProducts.map((product: Product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ProductCard
                    product={product}
                    showAddToCart={true}
                    showWishlist={true}
                  />
                </motion.div>
              ))}
        </div>

        {/* No Products Found */}
        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium mb-2">No products found</h3>
            <p className="text-gray-600">
              Please try adjusting your filters or check back later for new
              arrivals.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredProducts.length > 0 && totalPages > 1 && (
          <div className="mt-12 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"
                }`}
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {/* Show numbered page buttons */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const showPage =
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 &&
                        pageNum <= currentPage + 1);

                    const showEllipsisBefore =
                      pageNum === currentPage - 2 && currentPage > 3;
                    const showEllipsisAfter =
                      pageNum === currentPage + 2 &&
                      currentPage < totalPages - 2;

                    if (showEllipsisBefore || showEllipsisAfter) {
                      return (
                        <span key={pageNum} className="px-2 text-gray-400">
                          ...
                        </span>
                      );
                    }

                    if (!showPage) return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${
                          currentPage === pageNum
                            ? "bg-primary-500 text-white"
                            : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  },
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
