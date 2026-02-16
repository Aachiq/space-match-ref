"use client"
import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IBestSellerProduct } from '@/types/product.types';
import { parsePrice, formatPrice } from '@/utils/helpers';
import Image from 'next/image';

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'living-room', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'dining-room', label: 'Dining Room' },
];

interface FavoritesSectionProps {
  bestSellerProds: IBestSellerProduct[];
}

export default function FavoritesSection({ bestSellerProds }: FavoritesSectionProps) {
  const [activeTab, setActiveTab] = useState('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<IBestSellerProduct[]>([]);
  const [loading, setLoading] = useState(false);

  const processProducts = (productData: any[]) => {
    return productData.map((product: any) => ({
      ...product,
      price: parsePrice(product.price),
      originalPrice: product.originalPrice
        ? parsePrice(product.originalPrice)
        : null,
      retail_price: product.retail_price,
      vat_percent: product.vat_percent,
      discount: product.discount,
      images: product.images || [product.image_url || product.front_png || ""],
      colors: product.colors || product.color
        ? [{ name: product.color || "Default", hex: "#000000" }]
        : [{ name: "Default", hex: "#000000" }],
      rating: product.rating || 4.5,
      reviews: product.reviews || 12,
      stock: product.stock_quantity || product.stock || 10,
      designer: product.brand || product.vendor?.business_name || "Designer",
      inStock: (product.stock_quantity || product.stock || 10) > 0,
    }));
  };

  useEffect(() => {
    setProducts(processProducts(bestSellerProds));
  }, [bestSellerProds]);

  const resetToDefault = () => {
    setProducts(processProducts(bestSellerProds));
  };

  const fetchByCategory = async (tabId: string) => {
    if (tabId === 'all') {
      resetToDefault();
      return;
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) {
      resetToDefault();
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${backendUrl}/api/category/${tabId}`);
      if (!response.ok) {
        resetToDefault();
        return;
      }
      const json = await response.json();
      if (json.result === 'success' && json.data && json.data.length > 0) {
        setProducts(processProducts(json.data.slice(0, 8)));
      } else {
        resetToDefault();
      }
    } catch {
      resetToDefault();
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    fetchByCategory(tabId);
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 340;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const parsePriceValue = (price: string | number): number => {
    if (price === null || price === undefined || price === "") return 0;
    if (typeof price === "number") return price;
    if (typeof price === "string") {
      const parsed = parseFloat(price.replace(/,/g, ""));
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  return (
    <section className="section-spacing bg-white">
      <div className="container-luxury">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-2xl md:text-3xl tracking-wide uppercase mb-10">
            Our Favorites
          </h2>

          <div className="flex items-center justify-center gap-1 md:gap-2 border-b border-[#e5e5e5]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`relative px-4 md:px-6 py-3 text-xs font-medium tracking-[0.08em] uppercase transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'text-[#111]'
                    : 'text-[#999] hover:text-[#666]'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#111]"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="relative">
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-[#e5e5e5] flex items-center justify-center hover:bg-[#fafafa] transition-colors -ml-3 md:-ml-5"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4 text-[#111]" />
          </button>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-[#e5e5e5] flex items-center justify-center hover:bg-[#fafafa] transition-colors -mr-3 md:-mr-5"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4 text-[#111]" />
          </button>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b border-[#111]"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-[#999]">
              No products available
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
            >
              {products.slice(0, 8).map((product: any, index: number) => {
                const currentPrice = parsePriceValue(product.price);
                const retailPrice = parsePriceValue(product.retail_price || 0);
                const vatPercent = parsePriceValue(product.vat_percent || 5);
                const discountPercent = parsePriceValue(product.discount || 0);
                const originalPrice = retailPrice > 0 
                  ? retailPrice * (1 + vatPercent / 100)
                  : currentPrice;
                const hasDiscount = discountPercent > 0;
                const productImage = product.front_png || null;

                return (
                  <motion.div
                    key={product.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="group"
                  >
                    <Link href={`/product/${product.id}`} className="block">
                      <div className="relative aspect-square overflow-hidden bg-[#fafafa] mb-4">
                        {productImage ? (
                          <img
                            src={productImage}
                            alt={product.name}
                            className="w-full h-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#ccc] text-sm">
                            No image
                          </div>
                        )}
                        {hasDiscount && (
                          <span className="absolute top-3 left-3 bg-[#111] text-white text-[10px] font-medium px-2 py-1 uppercase tracking-wider">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        {product.brand && (
                          <p className="text-[#999] text-[10px] font-medium tracking-[0.15em] uppercase">
                            {product.brand}
                          </p>
                        )}
                        <h3 className="text-[#111] text-sm font-normal leading-snug line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[#111] text-sm font-medium flex items-center gap-0.5">
                            <img src="/ed.png" className="w-4 h-4 inline-block" alt="" />
                            {formatPrice(currentPrice)}
                          </span>
                          {hasDiscount && (
                            <span className="text-[#999] line-through text-xs">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                        </div>
                        <button className="mt-3 w-full text-xs font-medium text-[#111] uppercase tracking-[0.08em] border border-[#e5e5e5] py-2.5 hover:bg-[#111] hover:text-white transition-all duration-300">
                          View Options
                        </button>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/category/all"
            className="btn-outline"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
