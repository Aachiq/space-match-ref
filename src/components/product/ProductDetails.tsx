"use client";

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { ChevronRight, Heart, RotateCcw, Shield, Truck } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";
import { TransformedProduct } from "@/types/product.types";
import { kebab } from "@/utils/helpers";
import { trackEvent } from "@/lib/analytics";

// here Product to be passed as Props
interface IProductDetailsProps {
  product: TransformedProduct;
}

const parsePrice = (price: string | number): number => {
  if (typeof price === "number") return price;
  if (typeof price === "string") {
    return parseFloat(price.replace(/,/g, "")) || 0;
  }
  return 0;
};

const formatPrice = (price: number | string): string => {
  const numPrice = typeof price === "number" ? price : parsePrice(price);
  if (isNaN(numPrice) || numPrice === 0) return "0";
  return numPrice.toLocaleString("en-US");
};

export default function ProductDetails({ product }: IProductDetailsProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const { cart } = useCart();
  const [showWishlistAuthModal, setShowWishlistAuthModal] = useState(false);
  const [pendingWishlistItem, setPendingWishlistItem] = useState<any>(null);

  useEffect(() => {
    if (product) {
      trackEvent("product_viewed", {
        product_id: product.id,
        product_name: product.name,
        category: product.category,
        price: product.price,
        brand: product.designer,
      });
    }
  }, [product?.id]);

  const cartItem = cart.items.find(
    (item) =>
      item.type === "product" &&
      item.productId === product?.id &&
      item.selectedColor?.name === product?.colors[selectedColor]?.name,
  );
  const isInCart = !!cartItem;

  // Add wishlist functionality
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist } =
    useWishlist();
  const [isWishlistAnimating, setIsWishlistAnimating] = useState(false);

  // Discount calculation logic (same as ProductCard)
  const getDiscountInfo = () => {
    if (!product)
      return { hasDiscount: false, originalPrice: 0, discountPercent: 0 };

    const currentPrice = parsePrice(product.price);
    const retailPrice = parsePrice(product.retail_price);
    const vatPercent = parsePrice(product.vat_percent) || 5;
    const discountPercent = parsePrice(product.discount);

    // Calculate original price: retail_price + VAT
    const originalPrice =
      retailPrice > 0 ? retailPrice * (1 + vatPercent / 100) : currentPrice;

    // Check if there's a discount
    const hasDiscount = discountPercent > 0;

    return {
      hasDiscount,
      originalPrice,
      discountPercent,
      currentPrice,
    };
  };

  // Wishlist functionality
  const handleWishlistToggle = async () => {
    if (!product) return;

    setIsWishlistAnimating(true);

    try {
      const productId = product.id;
      const inWishlist = isInWishlist(productId, "product");

      if (inWishlist) {
        const wishlistItem = wishlist.items.find(
          (item) => item.product_id === productId && item.type === "product",
        );
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
          trackEvent("product_removed_from_wishlist", {
            product_id: product.id,
            product_name: product.name,
          });
        }
      } else {
        const { originalPrice } = getDiscountInfo();
        const itemToAdd = {
          type: "product" as const,
          productId: product.id,
          name: product.name,
          designer: product.designer,
          price: product.price,
          originalPrice: originalPrice,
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
          trackEvent("product_added_to_wishlist", {
            product_id: product.id,
            product_name: product.name,
            price: product.price,
          });
        } else if (result.error) {
          console.error("Failed to add to wishlist:", result.error);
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

    // Wait a bit for auth state to update
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (pendingWishlistItem) {
      setIsWishlistAnimating(true);
      try {
        const result = await addToWishlist(pendingWishlistItem, true);

        if (result.success) {
          trackEvent("product_added_to_wishlist", {
            product_id: product.id,
            product_name: product.name,
            price: product.price,
          });
        } else {
          console.error("Failed to add item after login:", result.error);
        }
      } catch (error) {
        console.error("Error adding item after login:", error);
      } finally {
        setPendingWishlistItem(null);
        setIsWishlistAnimating(false);
      }
    }
  };

  const handleImageSelect = (index: number) => {
    trackEvent("product_image_viewed", {
      product_id: product.id,
      image_index: index,
    });
    setSelectedImage(index);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => {
    setIsZoomed(true);
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  const getCurrentImage = () => {
    if (!product || !product.images || product.images.length === 0) {
      return "";
    }
    return product.images[selectedImage] || product.images[0];
  };

  if (!product) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="font-hatton text-3xl mb-4">Product Not Found</h2>
        <p className="mb-8">
          "The product you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/" className="btn-primary">
          Return to Home
        </Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id, "product");
  const { hasDiscount, discountPercent } = getDiscountInfo();

  return (
    <div className="bg-white">
      <div className="container-custom py-12">
        {/* Dynamic Breadcrumbs */}
        <div className="flex items-center text-sm mb-8">
          <Link
            href="/"
            className="text-gray-500 hover:text-primary-500 transition-colors"
          >
            Home
          </Link>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <Link
            href={`/category/${kebab(product.category)}`}
            className="text-gray-500 hover:text-primary-500 transition-colors capitalize"
          >
            {product.category}
          </Link>
          {product.subcategory && (
            <>
              <ChevronRight size={16} className="mx-2 text-gray-400" />
              <Link
                href={`/category/${kebab(product.category)}/${kebab(product.subcategory)}`}
                className="text-gray-500 hover:text-primary-500 transition-colors"
              >
                {product.subcategory}
              </Link>
            </>
          )}
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-900 font-medium truncate">
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-red-500 text-white text-sm px-3 py-1 rounded-full font-medium">
                  -{discountPercent}% OFF
                </span>
              </div>
            )}

            {/* Main Image */}
            <div
              className="aspect-square rounded-lg overflow-hidden gradient-bg relative group cursor-zoom-in"
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <img
                src={getCurrentImage()}
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-200 ease-out"
                style={
                  isZoomed
                    ? {
                        transform: `scale(2)`,
                        transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                      }
                    : {}
                }
              />
            </div>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => handleImageSelect(index)}
                    className={`aspect-square rounded-md overflow-hidden gradient-bg border-2 transition-all ${
                      selectedImage === index
                        ? "border-primary-500"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} - View ${index + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div>
              <p className="text-gray-500">{product.designer}</p>
              <h1 className="font-hatton text-3xl md:text-4xl mt-1 mb-2">
                {product.name}
              </h1>
              {/* <div className="flex items-center">
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? "text-yellow-500 fill-yellow-500"
                          : "text-gray-300 fill-gray-300"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-500">
                  {product.reviews} reviews
                </span>
              </div> */}
            </div>

            {/* Updated Price Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <p className="text-2xl font-medium flex items-center gap-1">
                  <img
                    src="/ed.png"
                    className="w-[1em] h-[1em] align-middle"
                    alt=""
                  />
                  {formatPrice(product.price)}
                </p>
                {product.discount > 0 && (
                  <p className="text-gray-500 line-through text-lg flex items-center gap-1">
                    <img
                      src="/ed.png"
                      className="w-[1em] h-[1em] align-middle"
                      alt=""
                    />
                    {formatPrice(
                      product.retail_price * (1 + product.vat_percent / 100),
                    )}
                  </p>
                )}
                {product.discount > 0 && (
                  <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded-full font-medium">
                    Save {product.discount}%
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">Price incl. VAT</p>
              {product?.stockQuantity && product?.stockQuantity <= 5 && (
                <p className="text-sm text-orange-600">
                  Only {product.stockQuantity} left in stock!
                </p>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Description</h3>
              <p
                className="text-gray-600"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-medium">Colors</h3>
                <div className="flex space-x-3">
                  {product.colors.map((color, index) => (
                    <button
                      key={color.name + "-" + index}
                      onClick={() => {
                        setSelectedColor(index);
                        trackEvent("product_color_selected", {
                          product_id: product.id,
                          color: color.name,
                        });
                      }}
                      className={`w-8 h-8 rounded-full border-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all ${
                        selectedColor === index
                          ? "border-black ring-2 ring-black ring-offset-2"
                          : "border-gray-200"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600">
                  Selected: {product.colors[selectedColor]?.name}
                </p>
              </div>
            )}

            {/* Add to Cart Section */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-4 mb-6">
                <AddToCartButton
                  product={product}
                  selectedColor={product.colors[selectedColor]}
                  quantity={quantity}
                  variant="primary"
                  size="lg"
                  showQuantityControls={isInCart} // Only show quantity controls when in cart
                  className="flex-1"
                  onQuantityChange={(newQuantity) => {
                    // Optional: sync the local quantity state when cart quantity changes
                    if (newQuantity === 0) {
                      setQuantity(1); // Reset to 1 when item is removed from cart
                    }
                  }}
                />

                {/* Custom Wishlist Button */}
                <motion.button
                  onClick={handleWishlistToggle}
                  disabled={isWishlistAnimating}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                    inWishlist
                      ? "border-red-300 bg-red-50 hover:bg-red-100"
                      : "border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {isWishlistAnimating ? (
                    <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Heart
                      size={20}
                      className={`transition-colors duration-200 ${
                        inWishlist
                          ? "text-red-500 fill-red-500"
                          : "text-gray-600 hover:fill-red-500"
                      }`}
                    />
                  )}
                </motion.button>
              </div>
            </div>

            {/* Product Features */}
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="flex items-start space-x-3">
                <Truck
                  size={20}
                  className="text-primary-500 flex-shrink-0 mt-0.5"
                />
                <div>
                  <h4 className="font-medium text-sm">Free Shipping</h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    On orders over{" "}
                    <img
                      src="/ed.png"
                      className="w-[1em] h-[1em] align-middle"
                      alt=""
                    />{" "}
                    500
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <RotateCcw
                  size={20}
                  className="text-primary-500 flex-shrink-0 mt-0.5"
                />
                <div>
                  <h4 className="font-medium text-sm">30-Day Returns</h4>
                  <p className="text-xs text-gray-500">Hassle-free returns</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Shield
                  size={20}
                  className="text-primary-500 flex-shrink-0 mt-0.5"
                />
                <div>
                  <h4 className="font-medium text-sm">
                    {product.warranty || "2-Year"} Warranty
                  </h4>
                  <p className="text-xs text-gray-500">
                    Manufacturer guarantee
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary-500 flex-shrink-0 mt-0.5"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M12 16v-4"></path>
                  <path d="M12 8h.01"></path>
                </svg>
                <div>
                  <h4 className="font-medium text-sm">Secure Payment</h4>
                  <p className="text-xs text-gray-500">
                    Encrypted transactions
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Product Details */}
            {(product.materials ||
              product.dimensions ||
              product.assemblyRequired) && (
              <div className="pt-6 border-t border-gray-200">
                <h3 className="font-medium mb-4">Product Details</h3>
                <div className="space-y-2 text-sm">
                  {product.materials && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Material:</span>
                      <span className="font-medium">{product.materials}</span>
                    </div>
                  )}
                  {product.dimensions && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dimensions:</span>
                      <span className="font-medium">
                        {product.dimensions.length}L ×{" "}
                        {product.dimensions.width}W ×{" "}
                        {product.dimensions.height}H cm
                      </span>
                    </div>
                  )}
                  {product.weight && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Weight:</span>
                      <span className="font-medium">{product.weight} kg</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Assembly Required:</span>
                    <span className="font-medium">
                      {product.assemblyRequired ? "Yes" : "No"}
                    </span>
                  </div>
                  {product.sku && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">SKU:</span>
                      <span className="font-medium">{product.sku}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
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
    </div>
  );
}
