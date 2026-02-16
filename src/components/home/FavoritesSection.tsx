"use client"
import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import LuxuryProductCard from '@/components/product/LuxuryProductCard';
import { IBestSellerProduct } from '@/types/product.types';
import { parsePrice } from '@/utils/helpers';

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
        const processedProducts = json.data.slice(0, 8).map((product: any) => ({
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
        setProducts(processedProducts);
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

  return (
    <section className="py-16 md:py-24 bg-gray-50">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="font-serif text-2xl md:text-3xl tracking-wide uppercase mb-8">
            Favorites
          </h2>

          <div className="flex items-center justify-center gap-1 md:gap-2 border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`relative px-4 md:px-6 py-3 text-sm font-medium tracking-wide transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'text-black'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"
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
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors -ml-2 md:-ml-4"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors -mr-2 md:-mr-4"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              No products available
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 px-1"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {products.map((product: any, index: number) => (
                <div
                  key={product.id}
                  className="flex-shrink-0 w-[280px] md:w-[300px]"
                  style={{ scrollSnapAlign: 'start' }}
                >
                  <LuxuryProductCard
                    product={product}
                    index={index}
                    variant="minimal"
                    showWishlist={false}
                    useCustomImage={false}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/category/all"
            className="inline-block text-sm font-medium text-gray-600 hover:text-black transition-colors underline underline-offset-4 tracking-wide"
          >
            View all
          </Link>
        </div>
      </div>
    </section>
  );
}
