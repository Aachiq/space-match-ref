"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  CheckCircle,
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import BookingModal from "@/components/ui/BookingModal";
import { Designer } from "@/components/designers/DesignersWrapper";
import { DesignLook } from "@/app/designer-room-styles/page";

interface DesignLookImage {
  id: string;
  design_look_id: string;
  image_url: string;
  image_label: string;
  image_order: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  front_png?: string;
  brand?: string;
  category: string;
  subcategory?: string;
  style?: string;
  room_type?: string;
  color?: string;
  materials?: string;
  description?: string;
  stock_quantity: number;
  discount?: number;
  retail_price?: number;
  vat_percent?: number;
  vendor?: { business_name: string };
}

interface ImageSpot {
  id: string;
  x_percentage: number;
  y_percentage: number;
  product_id?: string;
  product?: Product;
  design_look_image_id: string;
}

// ─── Skeleton Components ────────────────────────────────────────────────────

const DesignerInfoSkeleton = () => (
  <div className="container-custom relative -mt-24 z-10">
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse border-4 border-white shadow-lg" />
        <div className="flex-1">
          <div className="w-64 h-8 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="space-y-2 mb-4">
            <div className="w-full h-4 bg-gray-200 rounded animate-pulse" />
            <div className="w-3/4 h-4 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="w-24 h-4 bg-gray-200 rounded animate-pulse" />
            <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DesignLookSkeleton = () => (
  <div className="bg-white rounded-lg overflow-hidden shadow-sm">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
      <div className="space-y-4">
        <div className="aspect-[4/3] bg-gray-200 rounded-lg animate-pulse" />
        <div className="flex space-x-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-16 h-16 bg-gray-200 rounded-md animate-pulse" />
          ))}
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="w-24 h-4 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="space-y-2">
            <div className="w-full h-3 bg-gray-200 rounded animate-pulse" />
            <div className="w-4/5 h-3 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="w-3/4 h-8 bg-gray-200 rounded animate-pulse" />
        <div className="flex gap-2">
          <div className="w-16 h-6 bg-gray-200 rounded-full animate-pulse" />
          <div className="w-20 h-6 bg-gray-200 rounded-full animate-pulse" />
        </div>
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
              <div className="w-48 h-4 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="bg-stone-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="w-40 h-5 bg-gray-200 rounded animate-pulse" />
            <div className="w-32 h-8 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1 h-12 bg-gray-200 rounded animate-pulse" />
          <div className="w-32 h-12 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────

export default function DesignerDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [designer, setDesigner] = useState<Designer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [designerLooks, setDesignerLooks] = useState<DesignLook[]>([]);
  const [looksLoading, setLooksLoading] = useState(false);
  const [lookImages, setLookImages] = useState<{ [key: string]: DesignLookImage[] }>({});
  const [currentImageIndex, setCurrentImageIndex] = useState<{ [key: string]: number }>({});
  const [allLookSpots, setAllLookSpots] = useState<{ [key: string]: ImageSpot[] }>({});
  const [imageSpots, setImageSpots] = useState<{ [key: string]: ImageSpot[] }>({});
  const [hoveredSpotId, setHoveredSpotId] = useState("");
  const [addedLooks, setAddedLooks] = useState<string[]>([]);
  const [loadingLooks, setLoadingLooks] = useState<{ [key: string]: boolean }>({});
  const [bookingModal, setBookingModal] = useState(false);
  const imageRefs = useRef<{ [key: string]: HTMLImageElement | null }>({});

  const { addToCart } = useCart();

  // ─── API helpers ──────────────────────────────────────────────────────────

  const fetchDesignerLooks = async (designerId: string): Promise<DesignLook[]> => {
    try {
      setLooksLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/designers/looks/${designerId}`,
        { headers: { "Content-Type": "application/json" } }
      );
      if (!res.ok) throw new Error("Failed to fetch looks");
      const data = await res.json();
      return data.looks || [];
    } catch (err) {
      console.error("Error fetching looks:", err);
      return [];
    } finally {
      setLooksLoading(false);
    }
  };

  const fetchLookImages = async (lookId: string): Promise<DesignLookImage[]> => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/public/design-looks/${lookId}/images`
      );
      if (res.ok) return await res.json();
    } catch (err) {
      console.error("Error fetching look images:", err);
    }
    return [];
  };

  const fetchImageSpots = async (imageId: string, lookId: string): Promise<ImageSpot[]> => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/public/design-looks/${lookId}/spots/${imageId}`
      );
      if (res.ok) return await res.json();
    } catch (err) {
      console.error("Error fetching image spots:", err);
    }
    return [];
  };

  const loadLookData = async (lookId: string) => {
    setLoadingLooks((prev) => ({ ...prev, [lookId]: true }));
    try {
      const images = await fetchLookImages(lookId);

      const allSpots: ImageSpot[] = [];
      for (const image of images) {
        const spots = await fetchImageSpots(image.id, lookId);
        allSpots.push(...spots);
      }

      const productIds = [
        ...new Set(allSpots.map((s) => s.product_id).filter(Boolean) as string[]),
      ];

      let products: Product[] = [];
      if (productIds.length > 0) {
        const qs = new URLSearchParams(productIds.map((id) => ["product_ids", id]));
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/public/design-looks/products?${qs}`
        );
        if (res.ok) products = await res.json();
      }

      const updatedSpots = allSpots.map((spot) => ({
        ...spot,
        product: products.find((p) => p.id === spot.product_id),
      }));

      setLookImages((prev) => ({ ...prev, [lookId]: images }));
      setAllLookSpots((prev) => ({ ...prev, [lookId]: updatedSpots }));

      if (images.length > 0) {
        setCurrentImageIndex((prev) => ({ ...prev, [lookId]: 0 }));
        const firstImageSpots = updatedSpots.filter(
          (s) => s.design_look_image_id === images[0].id
        );
        setImageSpots((prev) => ({
          ...prev,
          [`${lookId}-${images[0].id}`]: firstImageSpots,
        }));
      }
    } catch (err) {
      console.error("Error loading look data:", err);
    } finally {
      setLoadingLooks((prev) => ({ ...prev, [lookId]: false }));
    }
  };

  // ─── Navigation helpers ───────────────────────────────────────────────────

  const handleImageNavigation = (lookId: string, direction: "prev" | "next") => {
    const images = lookImages[lookId];
    if (!images || images.length <= 1) return;
    const current = currentImageIndex[lookId] || 0;
    const newIndex =
      direction === "prev"
        ? current === 0 ? images.length - 1 : current - 1
        : current === images.length - 1 ? 0 : current + 1;

    setCurrentImageIndex((prev) => ({ ...prev, [lookId]: newIndex }));
    const spots = (allLookSpots[lookId] || []).filter(
      (s) => s.design_look_image_id === images[newIndex].id
    );
    setImageSpots((prev) => ({
      ...prev,
      [`${lookId}-${images[newIndex].id}`]: spots,
    }));
  };

  const handleThumbnailClick = (lookId: string, imageIndex: number) => {
    const images = lookImages[lookId];
    if (!images || imageIndex >= images.length) return;
    setCurrentImageIndex((prev) => ({ ...prev, [lookId]: imageIndex }));
    const spots = (allLookSpots[lookId] || []).filter(
      (s) => s.design_look_image_id === images[imageIndex].id
    );
    setImageSpots((prev) => ({
      ...prev,
      [`${lookId}-${images[imageIndex].id}`]: spots,
    }));
  };

  // ─── Spot position helpers ────────────────────────────────────────────────

  const getImagePosition = (spot: ImageSpot, lookId: string) => {
    const imageRef = imageRefs.current[lookId];
    if (!imageRef) return { left: `${spot.x_percentage}%`, top: `${spot.y_percentage}%` };
    const rect = imageRef.getBoundingClientRect();
    const containerRect = imageRef.parentElement?.getBoundingClientRect();
    if (!containerRect) return { left: `${spot.x_percentage}%`, top: `${spot.y_percentage}%` };
    return {
      left: `${rect.left - containerRect.left + (rect.width * spot.x_percentage) / 100}px`,
      top: `${rect.top - containerRect.top + (rect.height * spot.y_percentage) / 100}px`,
    };
  };

  const getPopupPosition = (spot: ImageSpot, lookId: string) => {
    const imageRef = imageRefs.current[lookId];
    if (!imageRef) return {};
    const rect = imageRef.getBoundingClientRect();
    const containerRect = imageRef.parentElement?.getBoundingClientRect();
    if (!containerRect) return {};
    const popupWidth = 280;
    const popupHeight = 200;
    const spotX = rect.left - containerRect.left + (rect.width * spot.x_percentage) / 100;
    const spotY = rect.top - containerRect.top + (rect.height * spot.y_percentage) / 100;
    let left = Math.min(Math.max(spotX, 0), containerRect.width - popupWidth);
    let top = spotY - popupHeight - 10;
    if (top < 0) top = spotY + 30;
    return { left: `${left}px`, top: `${top}px` };
  };

  // ─── Product/price helpers ────────────────────────────────────────────────

  const parsePrice = (price: string | number): number => {
    if (typeof price === "number") return price;
    return parseFloat(String(price).replace(/,/g, "")) || 0;
  };

  const formatPrice = (price: number): string =>
    isNaN(price) || price === 0 ? "0" : price.toLocaleString("en-US");

  const getUniqueProducts = (lookId: string) => {
    const productMap = new Map<string, { product: Product; count: number }>();
    (allLookSpots[lookId] || []).forEach((spot) => {
      if (spot.product_id && spot.product) {
        const existing = productMap.get(spot.product_id);
        if (existing) existing.count += 1;
        else productMap.set(spot.product_id, { product: spot.product, count: 1 });
      }
    });
    return Array.from(productMap.values());
  };

  const calculateTotalPrice = (lookId: string) =>
    getUniqueProducts(lookId).reduce(
      (sum, { product, count }) => sum + parsePrice(product.price) * count,
      0
    );

  // ─── Cart helpers ─────────────────────────────────────────────────────────

  const handleAddCompleteRoom = (look: DesignLook) => {
    const uniqueProducts = getUniqueProducts(look.id);
    if (!uniqueProducts.length) return;
    uniqueProducts.forEach(({ product, count }) => {
      addToCart({
        source: "designer",
        sourceDesignerId: look.designer_id,
        type: "product",
        productId: product.id,
        name: product.name,
        designer: designer?.display_name || "",
        price: product.price,
        image: product.front_png || product.image_url || "",
        quantity: count,
        selectedColor: product.color
          ? { name: product.color, hex: "#000000" }
          : { name: "Default", hex: "#000000" },
      });
    });
    setAddedLooks((prev) => [...prev, look.id]);
  };

  // ─── Data fetching ────────────────────────────────────────────────────────

  useEffect(() => {
    if (!id) return;
    const fetchDesigner = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/designers/${id}`
        );
        if (!res.ok) throw new Error("Designer not found");
        const data: Designer = await res.json();
        setDesigner(data);

        const looks = await fetchDesignerLooks(data.id);
        setDesignerLooks(looks);
        looks.forEach((look: DesignLook) => loadLookData(look.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch designer");
      } finally {
        setLoading(false);
      }
    };
    fetchDesigner();
  }, [id]);

  // ─── Render states ────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="bg-white">
        <div className="bg-gray-50 border-b border-gray-200">
          <div className="container-custom py-6">
            <Link href="/designers" className="inline-flex items-center text-gray-600 hover:text-black transition-colors">
              <ArrowLeft size={18} className="mr-2" />
              Back to All Designers
            </Link>
          </div>
        </div>
        <div className="h-[300px] bg-gray-200 animate-pulse relative">
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="flex flex-col items-center text-white">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p className="text-lg">Loading Designer...</p>
            </div>
          </div>
        </div>
        <DesignerInfoSkeleton />
        <div className="container-custom py-8 space-y-8">
          {[...Array(2)].map((_, i) => <DesignLookSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (error || !designer) {
    return (
      <div className="bg-white">
        <div className="bg-gray-50 border-b border-gray-200">
          <div className="container-custom py-6">
            <Link href="/designers" className="inline-flex items-center text-gray-600 hover:text-black transition-colors">
              <ArrowLeft size={18} className="mr-2" />
              Back to All Designers
            </Link>
          </div>
        </div>
        <div className="container-custom py-20 text-center">
          <h2 className="font-serif text-3xl mb-4">Designer Not Found</h2>
          <p className="mb-8 text-gray-600">The designer you're looking for doesn't exist or has been removed.</p>
          <Link href="/designers" className="bg-black text-white px-8 py-3 font-medium hover:bg-gray-900 transition-colors">
            Back to Designers
          </Link>
        </div>
      </div>
    );
  }

  // ─── Main render ──────────────────────────────────────────────────────────

  return (
    <div className="bg-white">
      {/* Back nav */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="container-custom py-6">
          <Link href="/designers" className="inline-flex items-center text-gray-600 hover:text-black transition-colors">
            <ArrowLeft size={18} className="mr-2" />
            Back to All Designers
          </Link>
        </div>
      </div>

      {/* Hero banner */}
      <div className="relative">
        <div
          className="h-[300px] bg-cover bg-center relative"
          style={{ backgroundImage: designer.banner_image_url ? `url(${designer.banner_image_url})` : undefined }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Designer info card */}
        <div className="container-custom relative -mt-24 z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg shadow-lg p-8"
          >
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-shrink-0">
                {designer.profile_image_url && (
                  <img
                    src={designer.profile_image_url}
                    alt={designer.display_name}
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                )}
              </div>
              <div className="flex-1">
                <h1 className="font-serif text-3xl text-gray-900 mb-2">{designer.display_name}</h1>
                <p className="text-gray-600 mb-4">{designer.bio}</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {designer.location && (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {designer.location}
                    </div>
                  )}
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Est. {designer.years_experience}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="container-custom py-16">
        <div className="space-y-2">
          {/* Philosophy */}
          {designer.philosophy && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="bg-stone-50 p-6 rounded-lg mb-8">
                <h3 className="font-medium text-gray-900 mb-3">Design Philosophy</h3>
                <p className="text-gray-700 italic">"{designer.philosophy}"</p>
              </div>
            </motion.section>
          )}

          {/* Portfolio / Design Looks */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl text-gray-900">Portfolio</h2>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <span className="px-4 py-2 text-sm font-medium rounded-md bg-white text-gray-900 shadow-sm">
                  Design Looks
                </span>
              </div>
            </div>

            {looksLoading ? (
              <div className="space-y-8">
                {[...Array(3)].map((_, i) => <DesignLookSkeleton key={i} />)}
              </div>
            ) : designerLooks.filter((l) => l.is_active && l.status === "approved").length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <p className="text-lg">No design looks available yet.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {designerLooks
                  .filter((look) => look.is_active && look.status === "approved")
                  .map((look, index) => {
                    const images = lookImages[look.id] || [];
                    const currentIndex = currentImageIndex[look.id] || 0;
                    const currentImage = images[currentIndex];
                    const spots = imageSpots[`${look.id}-${currentImage?.id}`] || [];
                    const uniqueProducts = getUniqueProducts(look.id);
                    const totalPrice = calculateTotalPrice(look.id);
                    const isAdded = addedLooks.includes(look.id);

                    return (
                      <motion.div
                        key={look.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                          {/* Left: image + thumbnails + designer note */}
                          <div className="space-y-4">
                            <div className="aspect-[4/3] overflow-hidden rounded-lg relative">
                              {loadingLooks[look.id] ? (
                                <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center">
                                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                                </div>
                              ) : (
                                <div className="relative w-full h-full">
                                  <img
                                    ref={(el) => { imageRefs.current[look.id] = el; }}
                                    src={currentImage?.image_url || look.mood_board_url}
                                    alt={currentImage?.image_label || look.title}
                                    className="w-full h-full object-cover"
                                  />

                                  {/* Prev/Next */}
                                  {images.length > 1 && (
                                    <>
                                      <button
                                        onClick={() => handleImageNavigation(look.id, "prev")}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all"
                                      >
                                        <ChevronLeft className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleImageNavigation(look.id, "next")}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all"
                                      >
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}

                                  {/* Product spots */}
                                  {spots.map((spot) => {
                                    const isHovered = hoveredSpotId === spot.id;
                                    return (
                                      <div key={spot.id}>
                                        <div
                                          className="absolute w-6 h-6 rounded-full border-2 cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 z-10 bg-black border-black hover:bg-gray-800"
                                          style={getImagePosition(spot, look.id)}
                                          onMouseEnter={() => setHoveredSpotId(spot.id)}
                                          onMouseLeave={() => setHoveredSpotId("")}
                                        >
                                          <div className="absolute inset-0 flex items-center justify-center">
                                            <Plus className="h-3 w-3 text-white" />
                                          </div>
                                        </div>

                                        {spot.product && isHovered && (
                                          <div
                                            className="absolute z-20 pointer-events-auto"
                                            style={getPopupPosition(spot, look.id)}
                                            onMouseEnter={() => setHoveredSpotId(spot.id)}
                                            onMouseLeave={() => setHoveredSpotId("")}
                                          >
                                            <div className="bg-white rounded-lg shadow-xl p-4 w-72 border border-gray-100">
                                              <div className="flex items-start space-x-3 mb-3">
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                  <img
                                                    src={spot.product.front_png || spot.product.image_url}
                                                    alt={spot.product.name}
                                                    className="w-full h-full object-cover"
                                                  />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                  <h5 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                                                    {spot.product.name}
                                                  </h5>
                                                  <p className="text-xs text-gray-500 mb-2">
                                                    {spot.product.brand || spot.product.vendor?.business_name}
                                                  </p>
                                                  <p className="text-lg font-bold text-gray-900 flex items-center gap-1">
                                                    <img src="/images/ed.png" className="w-[18px] inline-block" alt="" />
                                                    {formatPrice(parsePrice(spot.product.price))}
                                                  </p>
                                                </div>
                                              </div>
                                              <div className="text-xs text-gray-500 space-y-1">
                                                <div className="flex justify-between">
                                                  <span className="font-medium">Category:</span>
                                                  <span>{spot.product.category}</span>
                                                </div>
                                                {spot.product.style && (
                                                  <div className="flex justify-between">
                                                    <span className="font-medium">Style:</span>
                                                    <span>{spot.product.style}</span>
                                                  </div>
                                                )}
                                                {spot.product.color && (
                                                  <div className="flex justify-between">
                                                    <span className="font-medium">Color:</span>
                                                    <span>{spot.product.color}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Thumbnails */}
                            {images.length > 1 && (
                              <div className="flex space-x-2 overflow-x-auto">
                                {images.map((image, imageIndex) => (
                                  <button
                                    key={image.id}
                                    onClick={() => handleThumbnailClick(look.id, imageIndex)}
                                    className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                                      currentIndex === imageIndex ? "border-black" : "border-gray-200 hover:border-gray-400"
                                    }`}
                                  >
                                    <img src={image.image_url} alt={image.image_label} className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Designer note */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                                <User className="w-4 h-4 mr-2" />
                                Designer's Note
                              </h4>
                              <p className="text-sm text-gray-700 italic">
                                "{look.description || "A carefully curated design look."}"
                              </p>
                              <p className="text-xs text-gray-600 mt-2">— {designer.display_name}</p>
                            </div>
                          </div>

                          {/* Right: details */}
                          <div className="space-y-6">
                            <div>
                              <h3 className="font-serif text-2xl text-gray-900 mb-2">{look.title}</h3>
                              <div className="flex items-center gap-3 mb-3">
                                {look.style && (
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">{look.style}</span>
                                )}
                                {look.room_type && (
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">{look.room_type}</span>
                                )}
                              </div>
                              <p className="text-gray-600">{look.description || "A beautifully curated design look."}</p>
                            </div>

                            {/* What's included */}
                            <div>
                              <h4 className="font-medium text-gray-900 mb-3">What's Included:</h4>
                              <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex items-center">
                                  <CheckCircle className="w-4 h-4 text-stone-500 mr-2" />
                                  {uniqueProducts.length} carefully selected furniture pieces
                                </div>
                                <div className="flex items-center">
                                  <CheckCircle className="w-4 h-4 text-stone-500 mr-2" />
                                  Professional styling guidance
                                </div>
                                <div className="flex items-center">
                                  <CheckCircle className="w-4 h-4 text-stone-500 mr-2" />
                                  Complete room transformation
                                </div>
                                {images.length > 1 && (
                                  <div className="flex items-center">
                                    <CheckCircle className="w-4 h-4 text-stone-500 mr-2" />
                                    {images.length} different styling variations
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Pricing */}
                            <div className="bg-stone-50 p-6 rounded-lg">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">Complete Package Price</span>
                                <div className="text-right">
                                  {loadingLooks[look.id] ? (
                                    <div className="flex items-center space-x-2">
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      <span className="text-sm text-gray-500">Calculating...</span>
                                    </div>
                                  ) : (
                                    <p className="text-2xl font-bold text-gray-900 flex items-center gap-1">
                                      <img src="/images/ed.png" className="w-[22px] inline-block" alt="" />
                                      {formatPrice(totalPrice)}
                                    </p>
                                  )}
                                  <p className="text-xs text-gray-500 mt-1">All {uniqueProducts.length} items included</p>
                                </div>
                              </div>
                            </div>

                            {/* Action buttons */}
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleAddCompleteRoom(look)}
                                disabled={isAdded || loadingLooks[look.id]}
                                className={`flex-1 py-3 px-6 font-medium transition-colors ${
                                  isAdded
                                    ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                                    : "bg-black text-white hover:bg-gray-900"
                                }`}
                              >
                                {isAdded ? "Added to Cart" : "Add Complete Room"}
                              </button>
                              <button
                                onClick={() => setBookingModal(true)}
                                className="px-6 py-3 border border-black text-black font-medium hover:bg-gray-50 transition-colors"
                              >
                                Consult
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            )}
          </motion.section>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-8 text-center bg-stone-50 p-12 rounded-lg"
          >
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Ready to Transform Your Space?</h2>
            <p className="text-gray-600 mb-8 max-w-xl mx-auto">
              Book a personal consultation with {designer.display_name} and bring your vision to life.
            </p>
            <button
              onClick={() => setBookingModal(true)}
              className="bg-black text-white px-8 py-3 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
            >
              Request Consultation
            </button>
          </motion.div>
        </div>
      </div>

      {bookingModal && (
        <BookingModal
          isOpen={bookingModal}
          onClose={() => setBookingModal(false)}
          type="consultation"
          showDesignerStep={true}
        />
      )}
    </div>
  );
}
