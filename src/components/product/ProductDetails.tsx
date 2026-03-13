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
import ProductAccordion from "@/components/product/ProductAccordion";
import ProductFaq from "./ProductFaq";
import RelatedSameProduct from "./RelatedSameProduct";
import RelatedRoomTypeproducts from "./RelatedRoomTypeProducts";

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

  const { roomType, subcategory } = product;
  // take only the first room type if multiple
  const firstRoomType = roomType?.split(",")[0].trim();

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
            </div>

            {/* Updated Price Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                {/* Discounted or main price */}
                <p className="text-2xl font-medium flex items-center gap-1">
                  <img
                    src="/ed.png"
                    className="w-[1em] h-[1em] align-middle"
                    alt=""
                  />
                  {formatPrice(product.price)}
                </p>

                {/* Original price with strikethrough only if discount exists */}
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

                {/* Discount badge */}
                {product.discount > 0 && (
                  <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded-full font-medium">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-600">Price incl. VAT</p>

              {product?.stockQuantity && product.stockQuantity <= 5 && (
                <p className="text-sm text-orange-600">
                  Only {product.stockQuantity} left in stock!
                </p>
              )}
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
            <div className="pt-4 space-y-4">
              {/* Quantity + Wishlist Row */}
              <div className="flex items-center justify-between gap-4">
                {/* Add To Cart Button */}
                <AddToCartButton
                  product={product}
                  selectedColor={product.colors[selectedColor]}
                  quantity={quantity}
                  variant="primary"
                  size="lg"
                  className="w-full bg-black text-white py-4 text-sm tracking-widest"
                />

                {/* Wishlist Button */}
                <motion.button
                  onClick={handleWishlistToggle}
                  disabled={isWishlistAnimating}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-md transition-all
                    ${
                      inWishlist
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300 hover:bg-gray-100"
                    }`}
                >
                  <Heart
                    size={18}
                    className={`${inWishlist ? "text-red-500 fill-red-500" : "text-gray-600"}`}
                  />
                  <span className="text-sm">Wishlist</span>
                </motion.button>
              </div>

              {/* WhatsApp Button */}
              <a
                href={`https://wa.me/?text=I'm interested in ${product.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-100 text-green-700 py-2 hover:bg-green-200 transition border-[2px] border-[#67c15e]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-6 h-6"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp
              </a>
            </div>

            {/* Product Information Accordion */}
            <ProductAccordion product={product} />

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
          </motion.div>
        </div>
      </div>

      {/* Related products with room type */}
      {firstRoomType && subcategory && (
        <RelatedSameProduct
          roomType={firstRoomType}
          subCategory={subcategory}
        />
      )}

      {/* Related products with room type */}
      {firstRoomType && <RelatedRoomTypeproducts product={product} />}
      
      {/* Faq Product */}
      <div className="container-custom py-12">
        <ProductFaq />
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
