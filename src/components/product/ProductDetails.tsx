"use client";

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { ChevronRight, Heart, RotateCcw, Shield, Truck, Headset } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";
import { TransformedProduct } from "@/types/product.types";
import { kebab } from "@/utils/helpers";
import { trackEvent } from "@/lib/analytics";
import { WEBSITE_URL } from "@/utils/constants";
import ProductAccordion from "@/components/product/ProductAccordion";
import ProductFaq from "./ProductFaq";
import RelatedSameProduct from "./RelatedSameProduct";
import RelatedRoomTypeproducts from "./RelatedRoomTypeProducts";
import ReviewsModal from "./ReviewsModal";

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
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  // Auto-open review modal when redirected back after OAuth sign-in
  useEffect(() => {
    if (searchParams.get("openReview") === "true") {
      setShowReviewsModal(true);
      // Clean the param from the URL without a page reload
      const params = new URLSearchParams(searchParams.toString());
      params.delete("openReview");
      const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      router.replace(newUrl);
    }
  }, [searchParams]);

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
      <div className="container-custom py-10 md:py-16">
        {/* Dynamic Breadcrumbs */}
        <div className="flex items-center flex-wrap gap-0.5 text-xs text-gray-400 mb-10">
          <Link
            href="/"
            className="hover:text-[#d6ac60] transition-colors duration-200"
          >
            Home
          </Link>
          <ChevronRight size={13} className="mx-1 text-gray-300" />
          <Link
            href={`/category/${kebab(product.category)}`}
            className="hover:text-[#d6ac60] transition-colors duration-200 capitalize"
          >
            {product.category}
          </Link>
          {product.subcategory && (
            <>
              <ChevronRight size={13} className="mx-1 text-gray-300" />
              <Link
                href={`/category/${kebab(product.category)}/${kebab(product.subcategory)}`}
                className="hover:text-[#d6ac60] transition-colors duration-200"
              >
                {product.subcategory}
              </Link>
            </>
          )}
          <ChevronRight size={13} className="mx-1 text-gray-300" />
          <span className="text-gray-600 font-medium truncate max-w-[200px]">
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-3 relative"
          >
            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-3 left-3 z-10">
                <span className="bg-gray-900/80 text-white text-[10px] px-3 py-1 font-medium tracking-widest uppercase backdrop-blur-sm">
                  {discountPercent}% Off
                </span>
              </div>
            )}

            {/* Main Image */}
            <div
              className="aspect-[4/3] overflow-hidden bg-[#f7f5f2] relative group cursor-zoom-in border border-gray-100"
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
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => handleImageSelect(index)}
                    className={`aspect-square overflow-hidden bg-[#f7f5f2] border-2 transition-all duration-200 hover:opacity-90 ${
                      selectedImage === index
                        ? "border-[#d6ac60] shadow-sm"
                        : "border-transparent hover:border-gray-200"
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
            className="space-y-8 lg:pt-2"
          >
            {/* Designer + Name */}
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#d6ac60] mb-2">
                {product.designer}
              </p>
              <h1 className="font-hatton text-3xl md:text-4xl leading-tight tracking-tight text-gray-900">
                {product.name}
              </h1>
            </div>

            {/* Price Section */}
            <div className="space-y-2 pb-5 border-b border-gray-100">
              <div className="flex items-baseline gap-3 flex-wrap">
                <p className="text-3xl font-semibold text-gray-900 flex items-center gap-1.5">
                  <img
                    src="/ed.png"
                    className="w-[1em] h-[1em] align-middle"
                    alt=""
                  />
                  {formatPrice(product.price)}
                </p>

                {product.discount > 0 && (
                  <p className="text-gray-400 line-through text-base flex items-center gap-1">
                    <img
                      src="/ed.png"
                      className="w-[0.9em] h-[0.9em] align-middle opacity-50"
                      alt=""
                    />
                    {formatPrice(
                      product.retail_price * (1 + product.vat_percent / 100),
                    )}
                  </p>
                )}

                {product.discount > 0 && (
                  <span className="text-[11px] text-gray-500 font-medium tracking-wide">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-400 tracking-wide">
                Inclusive of VAT
              </p>

              {product?.stockQuantity && product.stockQuantity <= 5 && (
                <p className="text-xs font-semibold text-orange-600 bg-orange-50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" />
                  Only {product.stockQuantity} left in stock!
                </p>
              )}
            </div>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-3 border-t border-gray-100 pt-6">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                    Colour
                  </h3>
                  <span className="text-sm text-gray-700">
                    — {product.colors[selectedColor]?.name}
                  </span>
                </div>
                <div className="flex space-x-2.5">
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
                      className={`w-10 h-10 rounded-full border-2 focus:outline-none transition-all duration-200 ${
                        selectedColor === index
                          ? "border-[#d6ac60] ring-2 ring-[#d6ac60] ring-offset-2 shadow-sm"
                          : "border-gray-200 hover:border-gray-400 hover:scale-105"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart Section */}
            <div className="space-y-3">
              {/* Add To Cart + Wishlist Row */}
              <div className="flex items-stretch gap-3">
                <AddToCartButton
                  product={product}
                  selectedColor={product.colors[selectedColor]}
                  quantity={quantity}
                  variant="primary"
                  size="lg"
                  className="flex-1 bg-black text-white py-4 text-xs tracking-widest hover:bg-gray-900 transition-colors duration-200 rounded-none"
                />

                {/* Wishlist Button */}
                <motion.button
                  onClick={handleWishlistToggle}
                  disabled={isWishlistAnimating}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-2 px-5 py-4 h-full border rounded-none transition-all duration-200
                    ${
                      inWishlist
                        ? "border-red-200 bg-red-50 text-red-500"
                        : "border-gray-200 hover:border-gray-900 text-gray-600"
                    }`}
                >
                  <Heart
                    size={18}
                    className={`${inWishlist ? "text-red-500 fill-red-500" : "text-gray-500"}`}
                  />
                  <span className="text-sm font-medium">Wishlist</span>
                </motion.button>
              </div>

              {/* WhatsApp Button */}
              <a
                href={`https://wa.me/971506716344?text=I'm interested in ${product.name}%0A${WEBSITE_URL}/product/${product.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2.5 bg-transparent text-green-700 py-3 hover:bg-green-50 transition-colors duration-200 border border-green-300 rounded-none text-sm font-medium tracking-wide"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Ask on WhatsApp
              </a>
            </div>

            {/* Product Information Accordion */}
            <ProductAccordion
              product={product}
              onOpenReviews={() => setShowReviewsModal(true)}
            />

            {/* Product Features */}
            <div className="border-t border-gray-100 mt-2 grid grid-cols-4 divide-x divide-gray-100">
              <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5">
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
              <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5">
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
              <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5">
                <Shield size={18} className="text-[#d6ac60]" />
                <div>
                  <h4 className="font-semibold text-[10px] uppercase tracking-widest text-gray-800 leading-tight min-h-[2.5rem] flex items-center justify-center">
                    {/* {product.warranty || "2-Year"} Warranty */}
                    Secure Payment
                  </h4>
                  <p className="text-[10px] text-gray-400 leading-tight">
                    Encrypted checkout keeping your payment safe
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center text-center px-3 py-5 gap-2.5">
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
          </motion.div>
        </div>
      </div>

      {/* Related products with room type */}
      {firstRoomType && subcategory && (
        <RelatedSameProduct product={product} />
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

      <ReviewsModal
        isOpen={showReviewsModal}
        onClose={() => setShowReviewsModal(false)}
        productId={product.id}
        productName={product.name}
      />
    </div>
  );
}
