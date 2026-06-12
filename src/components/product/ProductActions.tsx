"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, RotateCcw, Shield, Truck, Headset } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { TransformedProduct } from "@/types/product.types";
import { trackEvent } from "@/lib/analytics";
import { WEBSITE_URL } from "@/utils/constants";
import ProductAccordion from "./ProductAccordion";

interface Props {
  product: TransformedProduct;
}

const parsePrice = (price: string | number): number => {
  if (typeof price === "number") return price;
  if (typeof price === "string") return parseFloat(price.replace(/,/g, "")) || 0;
  return 0;
};

export default function ProductActions({ product }: Props) {
  const [selectedColor, setSelectedColor] = useState(0);
  const [quantity] = useState(1);
  const [showWishlistAuthModal, setShowWishlistAuthModal] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState<any>(null);
  const [isWishlistAnimating, setIsWishlistAnimating] = useState(false);

  const { cart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist } = useWishlist();

  const inWishlist = isInWishlist(product.id, "product");

  useEffect(() => {
    trackEvent("product_viewed", {
      product_id: product.id,
      product_name: product.name,
      category: product.category,
      price: product.price,
      brand: product.designer,
    });
  }, [product?.id]);

  const getOriginalPrice = () => {
    const retailPrice = parsePrice(product.retail_price);
    const vatPercent = parsePrice(product.vat_percent) || 5;
    const currentPrice = parsePrice(product.price);
    return retailPrice > 0 ? retailPrice * (1 + vatPercent / 100) : currentPrice;
  };

  const handleWishlistToggle = async () => {
    setIsWishlistAnimating(true);
    try {
      if (isInWishlist(product.id, "product")) {
        const wishlistItem = wishlist.items.find(
          (item) => item.product_id === product.id && item.type === "product",
        );
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
          trackEvent("product_removed_from_wishlist", { product_id: product.id, product_name: product.name });
        }
      } else {
        const itemToAdd = {
          type: "product" as const,
          productId: product.id,
          name: product.name,
          designer: product.designer,
          price: product.price,
          originalPrice: getOriginalPrice(),
          image: product.images[0],
          selectedColor: product.colors[selectedColor],
          category: product.category,
          subcategory: product.subcategory,
          description: product.description,
          inStock: product.inStock,
          rating: product.rating,
          reviews: product.reviews,
        };
        const result = await addToWishlist(itemToAdd);
        if (result.requiresAuth) {
          setPendingWishlistItem(itemToAdd);
          setShowWishlistAuthModal(true);
          setIsWishlistAnimating(false);
          return;
        }
        if (result.success) {
          trackEvent("product_added_to_wishlist", { product_id: product.id, product_name: product.name, price: product.price });
        }
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setIsWishlistAnimating(false);
    }
  };

  const handleWishlistAuthSuccess = async () => {
    setShowWishlistAuthModal(false);
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (pendingWishlistItem) {
      setIsWishlistAnimating(true);
      try {
        const result = await addToWishlist(pendingWishlistItem, true);
        if (result.success) {
          trackEvent("product_added_to_wishlist", { product_id: product.id, product_name: product.name, price: product.price });
        }
      } catch (error) {
        console.error("Error adding item after login:", error);
      } finally {
        setPendingWishlistItem(null);
        setIsWishlistAnimating(false);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Colors */}
      {product.colors && product.colors.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">Color</h3>
            <span className="text-sm text-gray-700">: {product.is_fabric ? "Sample" : product.colors[selectedColor]?.name}</span>
          </div>
          <div className="flex space-x-2.5">
            {product.colors.map((color, index) => (
              <button
                key={color.name + "-" + index}
                onClick={() => {
                  setSelectedColor(index);
                  trackEvent("product_color_selected", { product_id: product.id, color: color.name });
                }}
                className={`w-10 h-10 rounded-full border-2 focus:outline-none transition-all duration-200 overflow-hidden ${
                  selectedColor === index
                    ? "border-[#d6ac60] ring-2 ring-[#d6ac60] ring-offset-2 shadow-sm"
                    : "border-gray-200 hover:border-gray-400 hover:scale-105"
                }`}
                style={product.is_fabric ? undefined : { backgroundColor: color.hex }}
                title={product.is_fabric ? "Sample" : color.name}
              >
                {product.is_fabric && product.side_png && (
                  <img
                    src={product.side_png}
                    alt={color.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add to Cart + Wishlist */}
      <div className="space-y-3">
        <div className="flex items-stretch gap-3">
          <AddToCartButton
            product={product}
            selectedColor={product.colors[selectedColor]}
            quantity={quantity}
            variant="primary"
            size="lg"
            disabled={!product.inStock}
            className="flex-1 bg-black text-white py-4 text-xs tracking-widest hover:bg-gray-900 transition-colors duration-200 rounded-none"
          />
          <motion.button
            onClick={handleWishlistToggle}
            disabled={isWishlistAnimating}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 px-5 py-4 h-full border rounded-none transition-all duration-200 ${
              inWishlist
                ? "border-red-200 bg-red-50 text-red-500"
                : "border-gray-200 hover:border-gray-900 text-gray-600"
            }`}
          >
            <Heart size={18} className={inWishlist ? "text-red-500 fill-red-500" : "text-gray-500"} />
            <span className="text-sm font-medium">Wishlist</span>
          </motion.button>
        </div>

        <a
          href={`https://wa.me/971506716344?text=I'm interested in ${product.name}%0A${WEBSITE_URL}/product/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2.5 bg-transparent text-green-700 py-3 hover:bg-green-50 transition-colors duration-200 border border-green-300 rounded-none text-sm font-medium tracking-wide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Ask on WhatsApp
        </a>
      </div>

      {/* Accordion */}
      <ProductAccordion product={product} />

      {/* Features */}
      <div className="border-t border-gray-100 mt-2 grid grid-cols-2 sm:grid-cols-4 divide-gray-100">
        <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5 border-r border-gray-100">
          <Truck size={18} className="text-[#d6ac60]" />
          <div>
            <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-800 leading-tight min-h-[2.5rem] flex items-center justify-center">
              Free Delivery & Installation
            </h4>
            <p className="text-[10px] text-gray-400 leading-tight flex items-center justify-center gap-0.5">
              Complimentary delivery and installation on orders over AED 500
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5 sm:border-r border-gray-100">
          <RotateCcw size={18} className="text-[#d6ac60]" />
          <div>
            <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-800 leading-tight min-h-[2.5rem] flex items-center justify-center">
              7-Day Returns
            </h4>
            <p className="text-[10px] text-gray-400 leading-tight">
              For eligible items (damaged, defective, or incorrect)
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5 border-r border-t sm:border-t-0 border-gray-100">
          <Shield size={18} className="text-[#d6ac60]" />
          <div>
            <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-800 leading-tight min-h-[2.5rem] flex items-center justify-center">
              Secure Payment
            </h4>
            <p className="text-[10px] text-gray-400 leading-tight">
              Encrypted checkout keeping your payment safe
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5 border-t sm:border-t-0 border-gray-100">
          <Headset size={18} className="text-[#d6ac60]" />
          <div>
            <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-800 leading-tight min-h-[2.5rem] flex items-center justify-center">
              Dedicated Support
            </h4>
            <p className="text-[10px] text-gray-400 leading-tight">
              Personalized help whenever you need it
            </p>
          </div>
        </div>
      </div>

      <WishlistAuthModal
        isOpen={showWishlistAuthModal}
        onClose={() => {
          setShowWishlistAuthModal(false);
          setPendingWishlistItem(null);
        }}
        onSuccess={handleWishlistAuthSuccess}
        itemName={product?.name}
      />
    </motion.div>
  );
}
