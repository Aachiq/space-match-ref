import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Product } from "../../types";
import AddToCartButton from "../cart/AddToCartButton";

interface LuxuryProductCardProps {
  product: Product;
  index?: number;
  showGradient?: boolean;
  showWishlist?: boolean;
  showRating?: boolean;
  showAddToCart?: boolean;
  variant?: "minimal" | "detailed";
  className?: string;
  useCustomImage?: boolean;
}

const LuxuryProductCard: React.FC<LuxuryProductCardProps> = ({
  product,
  index = 0,
  showGradient = false,
  showWishlist = false,
  showRating = false,
  showAddToCart = false,
  variant = "minimal",
  className = "",
  useCustomImage = false,
}) => {
  const productImage = useCustomImage
    ? "/louis-vuitton-blossom-stool-metal-by-tokujin-yoshioka--R96193_PM2_Front view copy copy.png"
    : product.front_png;

  const formatPrice = (price: number | string): string => {
    if (isNaN(price) || price === 0) return "0";
    return price.toLocaleString("en-US");
  };

  const parsePrice = (price: string | number): number => {
    if (price === null || price === undefined || price === "") return 0;
    if (typeof price === "number") return price;
    if (typeof price === "string") {
      const parsed = parseFloat(price.replace(/,/g, ""));
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const currentPrice = parsePrice(product.price);
  const retailPrice = parsePrice(product.retail_price || 0);
  const vatPercent = parsePrice(product.vat_percent || 5);
  const discountPercent = parsePrice(product.discount || 0);

  const originalPrice = retailPrice > 0 
    ? retailPrice * (1 + vatPercent / 100)
    : currentPrice;

  const hasDiscount = discountPercent > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className={`group relative overflow-hidden bg-white border border-gray-100 hover:border-gray-200 transition-all duration-300 ${className}`}
    >
      <Link to={`/product/${product.id}`} className="block h-full">
        {/* Image Container - Pure White Background */}
        <div className="relative aspect-square overflow-hidden bg-white flex items-center justify-center p-8">
          <img
            src={productImage}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Discount Badge */}
          {hasDiscount && (
            <div className="absolute top-4 left-4 z-20">
              <span className="bg-red-600 text-white text-xs font-medium px-3 py-1.5 rounded-sm shadow-sm">
                -{discountPercent}%
              </span>
            </div>
          )}

          {/* Wishlist Button */}
          {showWishlist && (
            <button className="absolute top-4 right-4 p-2.5 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 z-20">
              <Heart className="w-4 h-4 text-gray-700 hover:text-red-500 hover:fill-red-500 transition-colors" />
            </button>
          )}
        </div>

        {/* Product Information */}
        <div className="bg-white px-6 py-5 space-y-2">
          {/* Brand */}
          <p className="text-gray-500 text-xs font-medium tracking-widest uppercase">
            {product.brand}
          </p>

          {/* Product Name */}
          <h3 className="text-gray-900 font-medium text-base leading-snug tracking-tight min-h-[3rem] line-clamp-2">
            {product.name}
          </h3>

          {/* Price Section */}
          <div className="pt-2 space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-gray-900 font-semibold text-lg flex items-center gap-1">
                <img src="/ed.png" className="w-5 h-5 inline-block" alt="Currency" />
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-gray-400 line-through text-sm flex items-center gap-1">
                  <img src="/ed.png" className="w-4 h-4 inline-block opacity-60" alt="Currency" />
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
            
            <p className="text-gray-400 text-xs">
              Price incl. VAT
            </p>
          </div>
        </div>

        {/* Hover Effect - Bottom Border */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </Link>
    </motion.div>
  );
};

export default LuxuryProductCard;