"use client"

import { useState } from "react";
import { createPortal } from "react-dom";
import { useWishlist } from "@/contexts/WishlistContext";
import { trackEvent } from "@/lib/analytics";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";

interface HomeWishlistButtonProps {
  product: {
    id: string;
    name: string;
    price: string;
    image: string;
  };
}

export default function HomeWishlistButton({ product }: HomeWishlistButtonProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist } = useWishlist();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const inWishlist = isInWishlist(product.id, "product");

  const buildWishlistItem = () => ({
    type: "product" as const,
    productId: product.id,
    name: product.name,
    designer: "",
    price: product.price,
    image: product.image,
  });

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAnimating) return;

    setIsAnimating(true);

    try {
      if (inWishlist) {
        const wishlistItem = wishlist.items.find(
          (item) => item.product_id === product.id && item.type === "product"
        );
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
          trackEvent("product_removed_from_wishlist", {
            product_id: product.id,
            product_name: product.name,
          });
        }
      } else {
        const itemToAdd = buildWishlistItem();
        const result = await addToWishlist(itemToAdd);

        if (result.requiresAuth) {
          setShowAuthModal(true);
          setIsAnimating(false);
          return;
        }

        if (result.success) {
          trackEvent("product_added_to_wishlist", {
            product_id: product.id,
            product_name: product.name,
            price: product.price,
          });
        }
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setIsAnimating(false);
    }
  };

  const handleAuthSuccess = async () => {
    setShowAuthModal(false);
    await new Promise((resolve) => setTimeout(resolve, 500));

    setIsAnimating(true);
    try {
      const itemToAdd = buildWishlistItem();
      const result = await addToWishlist(itemToAdd, true);
      if (result.success) {
        trackEvent("product_added_to_wishlist", {
          product_id: product.id,
          product_name: product.name,
          price: product.price,
        });
      }
    } catch (error) {
      console.error("Error adding to wishlist after auth:", error);
    } finally {
      setIsAnimating(false);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 group/heart shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className={`w-4 h-4 transition-colors duration-200 ${
            inWishlist
              ? "text-[#d6ac60] fill-[#d6ac60]"
              : "text-gray-400 group-hover/heart:text-[#d6ac60] fill-none"
          }`}
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
      </button>

      {showAuthModal && createPortal(
        <WishlistAuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
          itemName={product.name}
        />,
        document.body
      )}
    </>
  );
}
