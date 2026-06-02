"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import AddToCartButton from "../cart/AddToCartButton";
import { Product } from "../../types";
import { useWishlist } from "../../contexts/WishlistContext";
import { useAuth } from "../../contexts/AuthContext";
import WishlistAuthModal from "../wishlist/WishlistAuthModal";
import Link from "next/link";
import Image from "next/image";

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
  showWishlist?: boolean;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  showAddToCart = false,
  showWishlist = true,
  className = "",
}) => {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist } =
    useWishlist();
  const [isWishlistAnimating, setIsWishlistAnimating] = useState(false);
  const { isAuthenticated } = useAuth();
  const [showWishlistAuthModal, setShowWishlistAuthModal] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState<any>(null);

  const parsePrice = (value: any): number => {
    if (!value) return 0;
    if (typeof value === "string") {
      const cleaned = value.replace(/[^0-9.-]/g, "");
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    if (typeof value === "number") {
      return isNaN(value) ? 0 : value;
    }
    return 0;
  };

  const formatPrice = (price: number): string => {
    if (isNaN(price) || price === 0) return "0";
    return price.toLocaleString("en-US");
  };

  const selectedColor =
    product.colors?.[selectedColorIndex] || product.colors?.[0];

  const currentPrice = parsePrice(product.price);
  const retailPrice = parsePrice(product.retail_price);
  const vatPercent = parsePrice(product.vat_percent);
  const discountPercent = parsePrice(product.discount);

  const originalPrice =
    retailPrice > 0
      ? retailPrice * (1 + (vatPercent as number) / 100)
      : currentPrice;

  const hasDiscount = discountPercent > 0;
  const discountPercentage = product.discount;

  const primaryImage = product.front_png || product.images?.[0] || "";

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      const itemToAdd = {
        type: "product" as const,
        productId: product.id,
        name: product.name,
        designer: product.designer,
        price: product.price,
        originalPrice: originalPrice,
        image: primaryImage,
        selectedColor: selectedColor,
        category: product.category,
        subcategory: product.subcategory,
        description: product.description,
        inStock: product.inStock,
        rating: product.rating,
        reviews: product.reviews,
      };
      setPendingWishlistItem(itemToAdd);
      setShowWishlistAuthModal(true);
      return;
    }

    setIsWishlistAnimating(true);

    try {
      const productId = product.id;
      const inWishlistNow = isInWishlist(productId, "product");

      if (inWishlistNow) {
        const wishlistItem = wishlist.items.find(
          (item) => item.product_id === productId && item.type === "product",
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
          originalPrice: originalPrice,
          image: primaryImage,
          selectedColor: selectedColor,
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
      setTimeout(() => setIsWishlistAnimating(false), 300);
    }
  };

  const handleWishlistAuthSuccess = async () => {
    setShowWishlistAuthModal(false);

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (pendingWishlistItem) {
      setIsWishlistAnimating(true);
      try {
        const result = await addToWishlist(pendingWishlistItem, true);
        if (!result.success) {
          console.error("Failed to add item after login:", result.error);
        }
      } catch (error) {
        console.error("Error adding to wishlist after auth:", error);
      } finally {
        setPendingWishlistItem(null);
        setIsWishlistAnimating(false);
      }
    }
  };

  const handleWishlistAuthClose = () => {
    setShowWishlistAuthModal(false);
    setPendingWishlistItem(null);
  };

  const inWishlist = isInWishlist(product.id, "product");

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        className={`bg-white hover:shadow-lg transition-all duration-300 group h-full flex flex-col ${className}`}
      >
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <Link href={`/product/${product.slug}`}>
            {primaryImage ? (
              <Image
                src={primaryImage}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 50vw, 300px"
                className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gray-100" />
            )}
          </Link>

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.isNew && (
              <span className="bg-gray-900 text-white text-[10px] px-2.5 py-1 font-medium tracking-wider uppercase">
                New
              </span>
            )}
            {hasDiscount && (
              <span className="bg-[#d6ac60] text-white text-[10px] px-2.5 py-1 font-bold tracking-wide">
                -{discountPercentage}%
              </span>
            )}
            {!product.stockQuantity || product.stockQuantity <= 0 && (
              <span className="bg-gray-400 text-white text-[10px] px-2.5 py-1 font-medium tracking-wider uppercase">
                Sold Out
              </span>
            )}
          </div>

          {showWishlist && (
            <button
              onClick={handleWishlistToggle}
              disabled={isWishlistAnimating}
              className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 disabled:opacity-50 shadow-sm group/heart"
            >
              {isWishlistAnimating ? (
                <div className="w-4 h-4 border-2 border-[#d6ac60] border-t-transparent rounded-full animate-spin" />
              ) : (
                <Heart
                  size={15}
                  strokeWidth={1.8}
                  className={`transition-colors duration-200 ${inWishlist
                      ? "text-[#d6ac60] fill-[#d6ac60]"
                      : "text-gray-400 group-hover/heart:text-[#d6ac60]"
                    }`}
                />
              )}
            </button>
          )}
        </div>

        <div className="p-4 space-y-2 flex flex-col flex-1 border-t border-gray-100">
          <div>
            <Link href={`/product/${product.slug}`}>
              <h3 className="text-sm font-medium text-gray-900 hover:text-[#d6ac60] transition-colors truncate">
                {product.name}
              </h3>
            </Link>

            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                {product.colors && product.colors.length > 0 && (
                  <>
                    <span className="text-[11px] text-gray-400 uppercase tracking-wide">Color:</span>
                    <div className="flex gap-1.5">
                      {product.colors.slice(0, 3).map((color, index) => (
                        <button
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedColorIndex(index);
                          }}
                          className={`w-4 h-4 rounded-full border transition-all overflow-hidden ${selectedColorIndex === index
                              ? "border-gray-800 ring-1 ring-gray-800 ring-offset-1"
                              : "border-gray-200 hover:border-gray-400"
                            }`}
                          style={product.is_fabric ? undefined : { backgroundColor: color.hex }}
                          title={product.is_fabric ? "Sample" : color.name}
                        >
                          {product.is_fabric && product.side_png && (
                            <Image
                              src={product.side_png}
                              alt={color.name}
                              width={16}
                              height={16}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </button>
                      ))}
                      {product.colors.length > 3 && (
                        <span className="text-[11px] text-gray-400 ml-0.5">
                          +{product.colors.length - 3}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>

              {product.designer && (
                <p className="text-xs text-gray-400">{product.designer}</p>
              )}
            </div>
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-semibold text-gray-900 flex items-center gap-0.5">
              <Image src="/ed.png" width={16} height={16} className="w-[1em] h-[1em]" alt="" />
              {formatPrice(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through flex items-center gap-0.5">
                <Image src="/ed.png" width={16} height={16} className="w-[1em] h-[1em]" alt="" />
                {formatPrice(retailPrice * (1 + vatPercent / 100))}
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-400">Price incl. VAT</p>

          {showAddToCart && (
            <div className="pt-2 mt-auto">
              <AddToCartButton
                product={product}
                selectedColor={selectedColor}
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
      </motion.div>

      {showWishlistAuthModal && (
        <WishlistAuthModal
          isOpen={showWishlistAuthModal}
          onClose={handleWishlistAuthClose}
          onSuccess={handleWishlistAuthSuccess}
        />
      )}
    </>
  );
};

export default ProductCard;
