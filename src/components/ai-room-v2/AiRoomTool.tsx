"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { trackEvent } from "@/lib/analytics";
import { useCart } from "@/contexts/CartContext";
import Link from "next/link";
import AiRoomErrorBoundary from "./AiRoomErrorBoundary";
import AiRoomGate from "./AiRoomGate";
import { useAiRoomIdentity } from "@/hooks/useAiRoomIdentity";
import { useAuth } from "@/contexts/AuthContext";
import PasswordNudgeBanner, {
  wasPasswordNudgeDismissed,
} from "@/components/auth/PasswordNudgeBanner";
import DesignHistory from "./DesignHistory";
import {
  matchProducts,
  generateDesign,
  pollDesign,
  friendlyAiRoomMessage,
  friendlyMessageForCode,
  getAiRoomBearer,
  AiRoomError,
  AiRoomProduct,
  AiRoomPosition,
  AiRoomHistoryJob,
} from "@/services/aiRoom.service";
import {
  Upload,
  CheckCircle,
  Circle,
  Loader2,
  Star,
  Sparkles,
  ShoppingCart,
  Download,
  Share2,
  Phone,
  ArrowLeft,
  AlertCircle,
  ChevronsLeftRight,
  Clock,
  CloudOff,
  Timer,
  ImageOff,
  SearchX,
  Coins,
} from "lucide-react";

const PLACEHOLDER_IMG = "/placeholder.png";

interface AiRoomErrorState {
  code: string;
  message: string;
}

function ProductImage({
  src,
  alt,
  sizes,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
}) {
  const initial = src && src.length > 0 ? src : PLACEHOLDER_IMG;
  const [current, setCurrent] = useState(initial);
  return (
    <Image
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
      onError={() => {
        if (current !== PLACEHOLDER_IMG) setCurrent(PLACEHOLDER_IMG);
      }}
    />
  );
}

function FallbackImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const initial = src && src.length > 0 ? src : PLACEHOLDER_IMG;
  const [current, setCurrent] = useState(initial);
  return (
    <img
      src={current}
      alt={alt}
      className={className}
      onError={() => {
        if (current !== PLACEHOLDER_IMG) setCurrent(PLACEHOLDER_IMG);
      }}
    />
  );
}

const GOLD = "#C9A96E";
const TEXT = "#1A1A1A";
const BG = "#FAFAF8";

const DESIGN_STYLES = [
  "Contemporary Luxury",
  "Minimalist",
  "Classic Arabic",
  "Modern Coastal",
  "Maximalist",
  "Industrial Chic",
];

const COLOUR_PALETTES = [
  "Warm Neutrals",
  "Cool Whites",
  "Earth Tones",
  "Dark & Moody",
  "Gold Accents",
];

const BUDGET_RANGES = [
  "Under 15,000",
  "15,000 – 50,000",
  "50,000 – 150,000",
  "150,000+",
];

const ROOM_TYPES = [
  "Living Room",
  "Bedroom",
  "Dining Room",
  "Home Office",
  "Kitchen",
];

const SAMPLE_ROOMS = [
  {
    label: "Living Room",
    src: "/images/ai-room/living-room.webp",
    alt: "Sample living room",
  },
  {
    label: "Bedroom",
    src: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=480&q=80",
    alt: "Sample bedroom",
  },
  {
    label: "Dining Room",
    src: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=480&q=80",
    alt: "Sample dining room",
  },
];

const stepLabels = ["Upload Room", "Set Preferences", "AI Analysis", "Your Result"];

const slideVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.28, ease: "easeIn" } },
};

function StepperHeader({ currentStep }: { currentStep: number }) {
  return (
    <div className="w-full bg-white border-b border-gray-100 px-4 py-5">
      <div className="max-w-3xl mx-auto flex items-start justify-between gap-2 overflow-x-auto">
        {stepLabels.map((label, i) => {
          const stepNum = i + 1;
          const isCompleted = currentStep > stepNum;
          const isActive = currentStep === stepNum;
          const isLast = i === stepLabels.length - 1;
          return (
            <div
              key={label}
              className={`flex items-start ${isLast ? "" : "flex-1"} min-w-0`}
            >
              {/* Step (circle + label below) */}
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                  style={{
                    backgroundColor: isCompleted ? GOLD : isActive ? GOLD : "#e5e7eb",
                    color: isCompleted || isActive ? "#fff" : "#9ca3af",
                  }}
                >
                  {isCompleted ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    stepNum
                  )}
                </div>
                <span
                  className="text-[11px] font-medium whitespace-nowrap hidden sm:block"
                  style={{ color: isActive ? TEXT : isCompleted ? GOLD : "#9ca3af" }}
                >
                  {label}
                </span>
              </div>
              {/* Connector dash, vertically aligned to the circle's center */}
              {!isLast && (
                <div className="flex-1 flex items-center min-w-[20px] mx-2" style={{ height: 28 }}>
                  <div
                    className="h-px w-full transition-all duration-500"
                    style={{ backgroundColor: currentStep > stepNum ? GOLD : "#e5e7eb" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UploadStep({
  uploadedImage,
  onFile,
  onNext,
}: {
  uploadedImage: string | null;
  onFile: (file: File) => void;
  onNext: () => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File, method: string = "file_picker") => {
      trackEvent("ai_room_image_upload_started", { method, source: "v2" });
      trackEvent("ai_room_v2_image_upload_started", { method });
      if (file.type.startsWith("image/")) {
        onFile(file);
        const sizeKb = Math.round(file.size / 1024);
        trackEvent("ai_room_image_uploaded", { file_size_kb: sizeKb, source: "v2" });
        trackEvent("ai_room_v2_image_uploaded", { file_size_kb: sizeKb });
      } else {
        trackEvent("ai_room_image_upload_failed", { reason: "invalid_type", source: "v2" });
      }
    },
    [onFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file, "drag_drop");
    },
    [handleFile]
  );

  const handleSampleRoom = (src: string, label: string) => {
    const method = "sample_room";
    trackEvent("ai_room_image_upload_started", { method, room: label, source: "v2" });
    trackEvent("ai_room_v2_image_upload_started", { method, room: label });
    trackEvent("ai_room_v2_sample_room_selected", { room: label });
    fetch(src)
      .then((r) => r.blob())
      .then((blob) => {
        const file = new File([blob], `${label.toLowerCase().replace(" ", "-")}.jpg`, { type: blob.type });
        onFile(file);
        const sizeKb = Math.round(blob.size / 1024);
        trackEvent("ai_room_image_uploaded", { file_size_kb: sizeKb, method, room: label, source: "v2" });
        trackEvent("ai_room_v2_image_uploaded", { file_size_kb: sizeKb, method, room: label });
      })
      .catch(() => {
        trackEvent("ai_room_image_upload_failed", { reason: "sample_fetch_failed", room: label, source: "v2" });
      });
  };

  return (
    <motion.div variants={slideVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed rounded-xl transition-all cursor-pointer p-10 text-center mb-6"
          style={{
            borderColor: isDragging ? GOLD : uploadedImage ? GOLD : "#d1d5db",
            backgroundColor: isDragging ? `${GOLD}08` : "#fff",
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          />
          {uploadedImage ? (
            <div className="space-y-3">
              <div className="relative w-full max-w-xs mx-auto aspect-[4/3] rounded-lg overflow-hidden">
                <img src={uploadedImage} alt="Uploaded room" className="w-full h-full object-cover" />
              </div>
              <p className="text-xs" style={{ color: GOLD }}>Click or drag to replace</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: `${GOLD}15` }}
              >
                <Upload size={26} style={{ color: GOLD }} />
              </div>
              <div>
                <p className="font-semibold text-base" style={{ color: TEXT }}>
                  Upload a Photo of Your Room
                </p>
                <p className="text-sm text-gray-400 mt-1">Drag &amp; drop your image here, or click to browse</p>
                <p className="text-xs text-gray-300 mt-2">JPG, PNG, WEBP · Max 20 MB</p>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mb-5 uppercase tracking-widest">or try with a sample room</p>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {SAMPLE_ROOMS.map((room) => (
            <button
              key={room.label}
              onClick={(e) => { e.stopPropagation(); handleSampleRoom(room.src, room.label); }}
              className="group relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition-all duration-200"
              style={{ borderColor: "transparent" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = GOLD; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "transparent"; }}
            >
              <Image src={room.src} alt={room.alt} fill sizes="160px" className="object-cover" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all" />
              <span className="absolute bottom-2 left-0 right-0 text-center text-white text-xs font-medium">
                {room.label}
              </span>
            </button>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={() => { if (uploadedImage) onNext(); }}
            disabled={!uploadedImage}
            className="px-8 py-3.5 font-semibold text-sm tracking-wide transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 hover:scale-105 disabled:hover:scale-100"
            style={{ backgroundColor: GOLD, color: "#fff", borderRadius: 4 }}
          >
            NEXT: SET PREFERENCES →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function PillChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 whitespace-nowrap"
      style={{
        backgroundColor: selected ? GOLD : "#fff",
        color: selected ? "#fff" : "#555",
        border: `1.5px solid ${selected ? GOLD : "#d1d5db"}`,
      }}
    >
      {label}
    </button>
  );
}

function PreferencesStep({
  selectedStyle,
  selectedPalette,
  selectedBudget,
  selectedRoomType,
  onSelectStyle,
  onSelectPalette,
  onSelectBudget,
  onSelectRoomType,
  onNext,
  onBack,
  creditsRemaining,
  creditsLimit,
  showCredits,
}: {
  selectedStyle: string | null;
  selectedPalette: string | null;
  selectedBudget: string | null;
  selectedRoomType: string | null;
  onSelectStyle: (v: string) => void;
  onSelectPalette: (v: string) => void;
  onSelectBudget: (v: string) => void;
  onSelectRoomType: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
  creditsRemaining: number | null;
  creditsLimit: number | null;
  showCredits: boolean;
}) {
  const canProceed = !!selectedStyle;

  return (
    <motion.div variants={slideVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-3xl mx-auto px-4 py-10 pb-28">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: "1px solid #ede9e3" }}>
          <div className="p-6 sm:p-8 grid sm:grid-cols-2 gap-x-10 gap-y-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 mb-3">Design Style</p>
              <div className="flex flex-wrap gap-2">
                {DESIGN_STYLES.map((s) => (
                  <PillChip key={s} label={s} selected={selectedStyle === s} onClick={() => onSelectStyle(s)} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 mb-3">Colour Palette</p>
              <div className="flex flex-wrap gap-2">
                {COLOUR_PALETTES.map((c) => (
                  <PillChip key={c} label={c} selected={selectedPalette === c} onClick={() => onSelectPalette(c)} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 mb-3">Budget Range (AED)</p>
              <div className="flex flex-wrap gap-2">
                {BUDGET_RANGES.map((b) => (
                  <PillChip key={b} label={b} selected={selectedBudget === b} onClick={() => onSelectBudget(b)} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 mb-3">Room Type</p>
              <div className="flex flex-wrap gap-2">
                {ROOM_TYPES.map((r) => (
                  <PillChip key={r} label={r} selected={selectedRoomType === r} onClick={() => onSelectRoomType(r)} />
                ))}
              </div>
            </div>
          </div>

          <div
            className="flex items-center justify-between px-6 sm:px-8 py-4"
            style={{ borderTop: "1px solid #ede9e3", backgroundColor: "#fdfcfa" }}
          >
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
              style={{ color: "#555" }}
            >
              <ArrowLeft size={14} /> BACK
            </button>
            <div className="flex items-center gap-3">
              {showCredits && creditsRemaining !== null && (
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap"
                  style={{ backgroundColor: `${GOLD}1a`, color: GOLD, border: `1px solid ${GOLD}55` }}
                  title="Free designs remaining for this email"
                >
                  {creditsRemaining} / {creditsLimit ?? 3} designs left
                </span>
              )}
              <button
                onClick={() => { if (canProceed) onNext(); }}
                disabled={!canProceed}
                className="flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-semibold tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
                style={{ backgroundColor: GOLD, color: "#fff" }}
              >
                GENERATE MY DESIGN
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1l1.5 3.5L12 6l-3.5 1.5L7 11l-1.5-3.5L2 6l3.5-1.5L7 1z" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const PROCESSING_CHECKS = [
  "Uploading your room image",
  "Matching products to your style",
];

function ProcessingStep({
  uploadedImage,
  matchStage,
  onAdvanceToResult,
}: {
  uploadedImage: string | null;
  matchStage: number;
  onAdvanceToResult: () => void;
}) {
  const advancedRef = useRef(false);

  useEffect(() => {
    if (matchStage >= PROCESSING_CHECKS.length && !advancedRef.current) {
      advancedRef.current = true;
      const t = setTimeout(() => {
        onAdvanceToResult();
      }, 600);
      return () => clearTimeout(t);
    }
  }, [matchStage, onAdvanceToResult]);

  return (
    <motion.div
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex items-center justify-center py-16 px-4"
      style={{ minHeight: 420 }}
    >
      <div className="max-w-sm w-full text-center">
        {uploadedImage && (
          <div className="relative mx-auto mb-10 rounded-xl overflow-hidden shadow-lg" style={{ maxWidth: 280 }}>
            <img src={uploadedImage} alt="Processing" className="w-full aspect-[4/3] object-cover" />
            <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${GOLD}cc` }}
              >
                <Loader2 size={24} className="text-white animate-spin" />
              </motion.div>
            </div>
          </div>
        )}

        <h3 className="text-lg font-bold mb-6" style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}>
          Designing Your Room…
        </h3>

        <div className="space-y-4 text-left max-w-xs mx-auto">
          {PROCESSING_CHECKS.map((check, i) => (
            <motion.div
              key={check}
              initial={{ opacity: 0.35 }}
              animate={{ opacity: i <= matchStage ? 1 : 0.35 }}
              className="flex items-center gap-3"
            >
              {i < matchStage ? (
                <CheckCircle size={18} style={{ color: "#22c55e" }} />
              ) : i === matchStage ? (
                <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Circle size={18} style={{ color: GOLD }} />
                </motion.div>
              ) : (
                <Circle size={18} className="text-gray-200" />
              )}
              <span className="text-sm font-medium" style={{ color: i <= matchStage ? TEXT : "#d1d5db" }}>
                {check}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm animate-pulse">
      <div className="aspect-[16/10] bg-gray-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-8 bg-gray-100 rounded mt-3" />
      </div>
    </div>
  );
}

function FurnitureStep({
  products,
  isLoading,
  apiError,
  selectedFurniture,
  onToggle,
  onViewDesign,
  isGenerating,
  onRetry,
  onBack,
}: {
  products: AiRoomProduct[];
  isLoading: boolean;
  apiError: string | null;
  selectedFurniture: string[];
  onToggle: (id: string) => void;
  onViewDesign: () => void;
  isGenerating: boolean;
  onRetry: () => void;
  onBack: () => void;
}) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const filtered = activeCategory === "All" ? products : products.filter((p) => p.category === activeCategory);
  const selectedTotal = products.filter((p) => selectedFurniture.includes(p.id)).reduce((s, p) => s + p.price, 0);

  return (
    <motion.div variants={slideVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-4xl mx-auto px-4 py-10 pb-32">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 mb-6 transition-colors">
          <ArrowLeft size={15} /> Back
        </button>
        <h3 className="font-bold text-xl mb-1" style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}>
          AI-Matched Furniture
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Select pieces for your room. Our AI recommends the best fits for your style.
        </p>

        {apiError ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-5 text-center">
            <AlertCircle size={32} className="mx-auto mb-3 text-red-400" />
            <p className="font-semibold text-red-700 mb-1">Could not match products</p>
            <p className="text-xs text-red-600 mb-4">{apiError}</p>
            <button
              onClick={onRetry}
              className="px-5 py-2 rounded text-white text-sm font-medium"
              style={{ backgroundColor: GOLD }}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {!isLoading && (
              <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setActiveCategory(cat);
                      trackEvent("ai_room_category_filter_changed", { category: cat, source: "v2" });
                      trackEvent("ai_room_v2_category_filter_changed", { category: cat });
                    }}
                    className="px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all"
                    style={{
                      backgroundColor: activeCategory === cat ? GOLD : "#fff",
                      color: activeCategory === cat ? "#fff" : "#6b7280",
                      border: `1px solid ${activeCategory === cat ? GOLD : "#e5e7eb"}`,
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : filtered.map((product) => {
                    const isSelected = selectedFurniture.includes(product.id);
                    return (
                      <motion.div
                        key={product.id}
                        layout
                        className="bg-white rounded-xl overflow-hidden border shadow-sm transition-all"
                        style={{
                          borderColor: isSelected ? GOLD : "#e5e7eb",
                          boxShadow: isSelected ? `0 0 0 2px ${GOLD}33` : undefined,
                        }}
                      >
                        <div className="relative aspect-[16/10] bg-gray-50 overflow-hidden">
                          <ProductImage
                            src={product.image_url}
                            alt={product.name}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                          {product.recommended && (
                            <span
                              className="absolute top-3 left-3 px-2 py-1 rounded text-xs font-semibold text-white flex items-center gap-1"
                              style={{ backgroundColor: GOLD }}
                            >
                              <Star size={9} fill="white" /> RECOMMENDED
                            </span>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex justify-between items-start mb-1">
                            <div className="flex-1 min-w-0 pr-2">
                              <p className="font-semibold text-sm truncate" style={{ color: TEXT }}>{product.name}</p>
                              <p className="text-xs text-gray-400">{product.brand}</p>
                            </div>
                            <span className="font-bold text-sm whitespace-nowrap" style={{ color: TEXT }}>
                              {product.currency} {product.price.toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              trackEvent("ai_room_recommendation_toggled", { product_id: product.id, selected: !isSelected, source: "v2" });
                              trackEvent("ai_room_v2_recommendation_toggled", { product_id: product.id, selected: !isSelected });
                              onToggle(product.id);
                            }}
                            className="mt-3 w-full py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2"
                            style={{
                              backgroundColor: isSelected ? GOLD : "transparent",
                              color: isSelected ? "#fff" : GOLD,
                              border: `2px solid ${GOLD}`,
                            }}
                          >
                            {isSelected ? <><CheckCircle size={15} />Added to Room</> : "Add to Room"}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
            </div>

            {!isLoading && !apiError && products.length === 0 && (
              <div className="text-center py-16">
                <Sparkles size={36} className="mx-auto mb-4" style={{ color: GOLD }} />
                <p className="font-semibold text-gray-700 mb-1">No products found</p>
                <p className="text-sm text-gray-400">Try adjusting your style preferences and generate again.</p>
              </div>
            )}
          </>
        )}
      </div>

      {!apiError && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-40 px-4 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                {selectedFurniture.length > 0
                  ? `${selectedFurniture.length} item${selectedFurniture.length > 1 ? "s" : ""} selected`
                  : "No items selected"}
              </p>
              <p className="font-bold" style={{ color: TEXT }}>
                AED {selectedTotal.toLocaleString()}
              </p>
            </div>
            <button
              onClick={onViewDesign}
              disabled={selectedFurniture.length === 0 || isLoading || isGenerating}
              className="px-8 py-3 rounded-md text-white font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
              style={{ backgroundColor: GOLD }}
            >
              {isGenerating ? (
                <><Loader2 size={16} className="animate-spin" /> Generating…</>
              ) : isLoading ? (
                "Loading…"
              ) : (
                <><Sparkles size={15} /> Generate Room</>
              )}
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  hotspots,
  onHotspotEnter,
  onHotspotLeave,
}: {
  beforeSrc: string;
  afterSrc: string;
  hotspots?: Array<{ productId: string; x: number; y: number; product: AiRoomProduct | undefined }>;
  onHotspotEnter?: (productId: string) => void;
  onHotspotLeave?: () => void;
}) {
  const [sliderX, setSliderX] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateSlider = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    setSliderX(pct);
  }, []);

  const onMouseDown = () => { dragging.current = true; };
  const onMouseMove = (e: React.MouseEvent) => { if (dragging.current) updateSlider(e.clientX); };
  const onMouseUp = () => { dragging.current = false; };
  const onTouchMove = (e: React.TouchEvent) => { updateSlider(e.touches[0].clientX); };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[16/10] overflow-hidden rounded-xl select-none cursor-col-resize"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchMove={onTouchMove}
    >
      <FallbackImg src={afterSrc} alt="After (AI-generated)" className="absolute inset-0 w-full h-full object-cover" />
      {/* Hotspots clipped to the After (right) side only — disappear when Before reveals them */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: `inset(0 0 0 ${sliderX}%)` }}
      >
        {hotspots?.map((hs) => (
          <button
            key={hs.productId}
            aria-label={hs.product?.name ? `Go to ${hs.product.name}` : "View product"}
            className="absolute group focus:outline-none pointer-events-auto"
            style={{
              left: `${hs.x}%`,
              top: `${hs.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onHotspotEnter?.(hs.productId);
              document.getElementById(`product-card-${hs.productId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          >
            <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ backgroundColor: `${GOLD}55` }} />
            <span
              className="relative block w-5 h-5 rounded-full bg-white/95 shadow-lg transition-transform duration-150 group-hover:scale-125"
              style={{ boxShadow: `0 0 0 2px ${GOLD}, 0 4px 10px rgba(0,0,0,0.35)` }}
            />
          </button>
        ))}
      </div>
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - sliderX}% 0 0)` }}>
        <FallbackImg src={beforeSrc} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
      </div>
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10"
        style={{ left: `${sliderX}%` }}
      >
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center"
          style={{ border: `2px solid ${GOLD}` }}
        >
          <ChevronsLeftRight size={14} style={{ color: GOLD }} />
        </div>
      </div>
      <div className="absolute top-3 left-3 px-2 py-1 rounded text-xs font-semibold bg-black/50 text-white">Before</div>
      <div className="absolute top-3 right-3 px-2 py-1 rounded text-xs font-semibold text-white" style={{ backgroundColor: `${GOLD}cc` }}>After</div>
      {/* Note: After is the base layer; Before is revealed from the left as the user drags. */}
    </div>
  );
}

function ErrorPanel({
  error,
  isGenerating,
  onRetry,
  onStartNew,
  onBack,
}: {
  error: AiRoomErrorState;
  isGenerating: boolean;
  onRetry: () => void;
  onStartNew: () => void;
  onBack: () => void;
}) {
  const code = error.code;

  const retryBtn = (
    <button
      onClick={onRetry}
      disabled={isGenerating}
      className="px-4 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-opacity"
      style={{ backgroundColor: GOLD }}
    >
      {isGenerating ? <><Loader2 size={14} className="animate-spin" /> Retrying…</> : "Try again"}
    </button>
  );
  const startOverBtn = (
    <button
      onClick={onStartNew}
      className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
    >
      Start over
    </button>
  );

  let icon: React.ReactNode;
  let headline: string;
  let subMessage: string;
  let actions: React.ReactNode;

  if (code === "RATE_LIMIT_EXCEEDED" || code === "RATE_LIMITED") {
    icon = <Clock size={36} className="text-amber-400" />;
    headline = "Hourly limit reached";
    subMessage = "You've sent too many requests. Please wait a few minutes before trying again.";
    actions = startOverBtn;
  } else if (code === "NO_CREDITS_REMAINING") {
    icon = <Coins size={36} style={{ color: GOLD }} />;
    headline = "No designs remaining";
    subMessage = "You've used all your free designs. Create an account to keep designing.";
    actions = (
      <>
        <Link
          href="/signup"
          className="px-4 py-2 rounded-lg text-white text-sm font-medium"
          style={{ backgroundColor: GOLD }}
        >
          Create account
        </Link>
        {startOverBtn}
      </>
    );
  } else if (code === "AI_SERVICE_UNAVAILABLE") {
    icon = <CloudOff size={36} className="text-gray-400" />;
    headline = "Service temporarily unavailable";
    subMessage = "Our AI design service is having a moment. Please try again in a few minutes.";
    actions = <>{retryBtn}{startOverBtn}</>;
  } else if (code === "TIMEOUT") {
    icon = <Timer size={36} className="text-amber-400" />;
    headline = "That took too long";
    subMessage = "The design generation timed out. Try again — it usually works on the second attempt.";
    actions = <>{retryBtn}{startOverBtn}</>;
  } else if (code === "INVALID_IMAGE_FORMAT" || code === "IMAGE_TOO_LARGE") {
    icon = <ImageOff size={36} className="text-gray-400" />;
    headline = code === "IMAGE_TOO_LARGE" ? "Image too large" : "Unsupported image format";
    subMessage = error.message;
    actions = (
      <button
        onClick={onStartNew}
        className="px-4 py-2 rounded-lg text-white text-sm font-medium"
        style={{ backgroundColor: GOLD }}
      >
        Try a different image
      </button>
    );
  } else if (code === "NO_PRODUCTS_FOUND") {
    icon = <SearchX size={36} className="text-gray-400" />;
    headline = "No matching products found";
    subMessage = "We couldn't find furniture that matches your style. Try adjusting your preferences.";
    actions = (
      <>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-lg text-white text-sm font-medium"
          style={{ backgroundColor: GOLD }}
        >
          Change preferences
        </button>
        {startOverBtn}
      </>
    );
  } else {
    icon = <AlertCircle size={36} className="text-red-400" />;
    headline = "Something went wrong";
    subMessage = error.message;
    actions = <>{retryBtn}{startOverBtn}</>;
  }

  return (
    <div
      className="aspect-[16/9] flex flex-col items-center justify-center gap-3 px-8 text-center"
      style={{ backgroundColor: `${GOLD}08` }}
    >
      {icon}
      <p className="text-sm font-semibold text-gray-800">{headline}</p>
      <p className="text-xs text-gray-500 max-w-xs leading-relaxed">{subMessage}</p>
      <div className="flex gap-2 mt-2 flex-wrap justify-center">
        {actions}
      </div>
    </div>
  );
}

function ResultStep({
  products,
  selectedFurniture,
  generatedImageUrl,
  jobId,
  positions,
  uploadedImage,
  generationError,
  isGenerating,
  onRetryGenerate,
  onStartNew,
  onBack,
  token,
  onPollTerminal,
  onLoadDesign,
}: {
  products: AiRoomProduct[];
  selectedFurniture: string[];
  generatedImageUrl: string | null;
  jobId: string | null;
  positions: AiRoomPosition[] | null;
  uploadedImage: string | null;
  generationError: AiRoomErrorState | null;
  isGenerating: boolean;
  onRetryGenerate: () => void;
  onStartNew: () => void;
  onBack: () => void;
  token: string | null;
  /** Fired when polling reaches a terminal state (complete or failed)
   * so the parent can refresh credits — backend may have refunded. */
  onPollTerminal?: (status: "complete" | "failed") => void;
  onLoadDesign?: (job: AiRoomHistoryJob) => void;
}) {
  const { addToCart } = useCart();
  const [resolvedImage, setResolvedImage] = useState<string | null>(generatedImageUrl);
  const [resolvedPositions, setResolvedPositions] = useState<AiRoomPosition[] | null>(positions);
  const [pollError, setPollError] = useState<AiRoomErrorState | null>(null);
  const [showSuccessBadge, setShowSuccessBadge] = useState(false);
  const prevResolvedImageRef = useRef<string | null>(null);
  const [isPolling, setIsPolling] = useState(!!jobId && !generatedImageUrl);

  useEffect(() => {
    if (resolvedImage && !prevResolvedImageRef.current) {
      setShowSuccessBadge(true);
      const t = setTimeout(() => setShowSuccessBadge(false), 2500);
      return () => clearTimeout(t);
    }
    prevResolvedImageRef.current = resolvedImage;
  }, [resolvedImage]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleHotspotEnter = useCallback((productId: string) => {
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    setHighlightedProductId(productId);
    document.getElementById(`product-card-${productId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const handleHotspotLeave = useCallback(() => {
    highlightTimer.current = setTimeout(() => setHighlightedProductId(null), 600);
  }, []);

  useEffect(() => {
    setResolvedImage(generatedImageUrl);
    if (generatedImageUrl) setPollError(null);
  }, [generatedImageUrl]);
  useEffect(() => { setResolvedPositions(positions); }, [positions]);
  useEffect(() => {
    if (isGenerating) setPollError(null);
  }, [isGenerating]);

  useEffect(() => {
    if (!jobId || generatedImageUrl) return;
    setIsPolling(true);
    setPollError(null);
    pollRef.current = setInterval(async () => {
      try {
        const result = await pollDesign(jobId);
        if (result.status === "complete" && result.image_url) {
          clearInterval(pollRef.current!);
          setResolvedImage(result.image_url);
          if (result.positions) setResolvedPositions(result.positions);
          setIsPolling(false);
          trackEvent("ai_room_v2_generate_completed", { via: "poll" });
          onPollTerminal?.("complete");
        } else if (result.status === "failed") {
          clearInterval(pollRef.current!);
          const raw = result.error ?? "AI generation failed. Please try again.";
          setPollError({ code: raw, message: friendlyMessageForCode(raw, raw) });
          setIsPolling(false);
          trackEvent("ai_room_v2_generate_failed", { via: "poll", error: raw });
          // Backend refunds the debit on failure — refresh badge.
          onPollTerminal?.("failed");
        }
      } catch (err) {
        clearInterval(pollRef.current!);
        const msg = friendlyAiRoomMessage(err, "Lost connection while generating. Please try again.");
        const errCode = err instanceof AiRoomError ? err.code : "UNKNOWN";
        setPollError({ code: errCode, message: msg });
        onPollTerminal?.("failed");
        setIsPolling(false);
        trackEvent("ai_room_v2_generate_failed", { via: "poll", error: msg });
      }
    }, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [jobId, generatedImageUrl]);

  const selectedProducts = products.filter((p) => selectedFurniture.includes(p.id));
  const subtotal = selectedProducts.reduce((s, p) => s + p.price, 0);

  const handleAddAllToCart = async () => {
    if (selectedProducts.length === 0) return;
    setCartLoading(true);
    setCartSuccess(false);
    try {
      for (const p of selectedProducts) {
        addToCart({
          type: "product",
          productId: p.id,
          name: p.name,
          designer: p.brand,
          price: p.price,
          image: p.image_url,
          quantity: 1,
        });
      }
      trackEvent("ai_room_add_all_to_cart_clicked", { item_count: selectedProducts.length, total: subtotal, source: "v2" });
      trackEvent("ai_room_v2_add_all_to_cart_clicked", { item_count: selectedProducts.length, total: subtotal });
      setCartSuccess(true);
      setTimeout(() => setCartSuccess(false), 3000);
    } finally {
      setCartLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resolvedImage) return;
    trackEvent("ai_room_design_downloaded", { source: "v2" });
    trackEvent("ai_room_v2_design_downloaded", {});
    const a = document.createElement("a");
    a.href = resolvedImage;
    a.download = "ai-room-design.png";
    a.click();
  };

  const showProducts = !!(resolvedImage && !isGenerating && !isPolling && !pollError && !generationError);

  return (
    <motion.div variants={slideVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

        {/* Header row */}
        <div className="flex items-start justify-between mb-5 gap-3">
          <div>
            <h3 className="font-bold text-lg sm:text-xl mb-0.5" style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}>
              Your Dream Room
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">Drag the handle to compare before &amp; after.</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={handleDownload}
              disabled={!resolvedImage}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download size={13} /> <span className="hidden sm:inline">Download</span>
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors">
              <Share2 size={13} /> <span className="hidden sm:inline">Share</span>
            </button>
            <DesignHistory
              token={token}
              onLoadDesign={onLoadDesign}
            />
          </div>
        </div>

        {/* Two-column layout: slider left, products right */}
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 lg:items-start">

          {/* LEFT — Slider (full width mobile, ~60% desktop) */}
          <div className="w-full lg:w-[60%] flex-shrink-0">
            <div className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm relative">
              {isGenerating && !isPolling ? (
                <div className="aspect-[16/9] flex items-center justify-center gap-2" style={{ backgroundColor: `${GOLD}11` }}>
                  <Loader2 size={16} className="animate-spin" style={{ color: GOLD }} />
                  <p className="text-sm font-medium" style={{ color: GOLD }}>Sending to AI…</p>
                </div>
              ) : isPolling ? (
                <div className="aspect-[16/9] flex flex-col items-center justify-center gap-4 px-8" style={{ backgroundColor: `${GOLD}11` }}>
                  <motion.div
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${GOLD}cc` }}
                  >
                    <Loader2 size={24} className="text-white animate-spin" />
                  </motion.div>
                  <div className="w-full max-w-xs">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium" style={{ color: GOLD }}>AI is designing your room…</span>
                      <span className="text-gray-400">20–40 s</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: GOLD }}
                        initial={{ width: "0%" }}
                        animate={{ width: "95%" }}
                        transition={{ duration: 40, ease: "linear" }}
                      />
                    </div>
                  </div>
                </div>
              ) : (pollError || generationError) ? (
                <ErrorPanel
                  error={(pollError ?? generationError)!}
                  isGenerating={isGenerating}
                  onRetry={onRetryGenerate}
                  onStartNew={onStartNew}
                  onBack={onBack}
                />
              ) : resolvedImage && uploadedImage ? (
                <BeforeAfterSlider
                  beforeSrc={uploadedImage}
                  afterSrc={resolvedImage}
                  hotspots={resolvedPositions?.map((pos) => ({
                    productId: pos.productId,
                    x: pos.x,
                    y: pos.y,
                    product: products.find((p) => p.id === pos.productId),
                  }))}
                  onHotspotEnter={handleHotspotEnter}
                  onHotspotLeave={handleHotspotLeave}
                />
              ) : resolvedImage ? (
                <div className="relative aspect-[16/9]">
                  <ProductImage src={resolvedImage} alt="Your AI-designed room" sizes="100vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <Sparkles size={14} style={{ color: GOLD }} />
                    <span className="text-white text-sm font-medium">{selectedProducts.length} pieces placed</span>
                  </div>
                </div>
              ) : (
                <div className="aspect-[16/9] flex flex-col items-center justify-center" style={{ backgroundColor: `${GOLD}11` }}>
                  <Sparkles size={44} className="mx-auto mb-3" style={{ color: GOLD }} />
                  <p className="text-sm font-medium" style={{ color: GOLD }}>AI-Designed Room Preview</p>
                </div>
              )}
              <AnimatePresence>
                {showSuccessBadge && (
                  <motion.div
                    key="success-badge"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <div
                      className="flex items-center gap-2 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold"
                      style={{ backgroundColor: GOLD }}
                    >
                      <CheckCircle size={18} />
                      Design ready!
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* RIGHT — Products panel (full width mobile, ~40% desktop, sticky + scrollable) */}
          <div className="w-full lg:w-[40%] lg:sticky lg:top-20 flex flex-col">
            {showProducts ? (
              <div
                className="rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden"
                style={{ backgroundColor: "#fff" }}
              >
                {/* Panel header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
                  <h4 className="font-bold text-base" style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}>
                    Furniture in This Design
                  </h4>
                  {selectedProducts.length > 0 && (
                    <span className="text-xs text-gray-400 text-right">
                      {selectedProducts.length} pieces<br />
                      <span className="font-semibold" style={{ color: GOLD }}>AED {subtotal.toLocaleString()}</span>
                    </span>
                  )}
                </div>

                {/* Scrollable product grid */}
                <div className="overflow-y-auto lg:max-h-[420px] p-3 flex-1">
                  {selectedProducts.length === 0 ? (
                    <p className="text-sm text-gray-400 py-8 text-center">No items matched</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {selectedProducts.map((p) => {
                        const isHighlighted = highlightedProductId === p.id;
                        const card = (
                          <div
                            id={`product-card-${p.id}`}
                            className="bg-white rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                            style={{
                              borderColor: isHighlighted ? GOLD : "#f3f4f6",
                              borderWidth: "2px",
                              boxShadow: isHighlighted ? `0 0 0 3px ${GOLD}33, 0 6px 16px rgba(0,0,0,0.08)` : undefined,
                              transform: isHighlighted ? "translateY(-2px)" : undefined,
                            }}
                          >
                            <div className="relative aspect-square bg-gray-50">
                              <ProductImage src={p.image_url} alt={p.name} sizes="(max-width: 1024px) 50vw, 20vw" />
                            </div>
                            <div className="p-2.5">
                              <p className="text-xs font-semibold leading-tight line-clamp-2 mb-0.5" style={{ color: TEXT }}>{p.name}</p>
                              <p className="text-[10px] text-gray-400 mb-1">{p.brand}</p>
                              <p className="text-xs font-bold" style={{ color: GOLD }}>{p.currency} {p.price.toLocaleString()}</p>
                            </div>
                          </div>
                        );
                        return p.slug ? (
                          <a key={p.id} href={`/product/${p.slug}`} target="_blank" rel="noopener noreferrer">
                            {card}
                          </a>
                        ) : (
                          <div key={p.id}>{card}</div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Cart success */}
                {cartSuccess && (
                  <div className="mx-3 mb-2 rounded-md bg-green-50 border border-green-200 px-3 py-2 flex items-center gap-2 flex-shrink-0">
                    <CheckCircle size={13} className="text-green-600 flex-shrink-0" />
                    <p className="text-xs font-medium text-green-700">Items added to your cart!</p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="p-3 border-t border-gray-100 flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={handleAddAllToCart}
                    disabled={cartLoading || selectedProducts.length === 0}
                    className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: GOLD }}
                  >
                    {cartLoading ? (
                      <><Loader2 size={15} className="animate-spin" /> Adding…</>
                    ) : (
                      <><ShoppingCart size={15} /> Add All to Cart</>
                    )}
                  </button>
                  <button
                    onClick={onStartNew}
                    className="w-full py-2.5 rounded-xl text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
                    style={{ color: TEXT }}
                  >
                    Start New Design
                  </button>
                </div>
              </div>
            ) : (isPolling || isGenerating) ? (
              <div
                className="rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col items-center justify-center text-center gap-3"
                style={{ backgroundColor: "#fff", minHeight: 200 }}
              >
                <Loader2 size={22} className="animate-spin" style={{ color: GOLD }} />
                <p className="text-sm font-medium" style={{ color: TEXT }}>Matching furniture…</p>
                <p className="text-xs text-gray-400">Your personalised picks will appear here</p>
              </div>
            ) : null}
          </div>

        </div>

        {/* CTA banner — full width below both columns */}
        <div className="mt-6 rounded-2xl p-6 sm:p-10 text-center" style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #2d1f0e 100%)" }}>
          <h4 className="text-lg sm:text-2xl font-bold text-white mb-2" style={{ fontFamily: "var(--font-playfair), serif" }}>
            Need Professional Assistance?
          </h4>
          <p className="text-gray-400 text-xs sm:text-sm mb-5 max-w-lg mx-auto">
            Our interior design experts can refine your concept and manage the full delivery and installation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="px-6 py-3 rounded-md text-white text-sm font-semibold flex items-center justify-center gap-2" style={{ backgroundColor: GOLD }}>
              <Phone size={14} /> Book a Consultation
            </button>
            <button onClick={onStartNew} className="px-6 py-3 rounded-md text-sm font-semibold border-2 border-white/30 text-white hover:bg-white/10 transition-colors">
              Start New Design
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LimitReachedPanel({ onDismiss }: { onDismiss: () => void }) {
  return (
    <motion.div
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-md mx-auto px-4 py-12"
    >
      <div
        className="bg-white rounded-2xl shadow-sm overflow-hidden text-center p-8"
        style={{ border: "1px solid #ede9e3" }}
      >
        <div
          className="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-5"
          style={{ backgroundColor: `${GOLD}1a` }}
        >
          <Sparkles size={22} style={{ color: GOLD }} />
        </div>
        <h3
          className="text-xl font-bold mb-2"
          style={{ fontFamily: "var(--font-playfair), serif", color: TEXT }}
        >
          You&apos;ve used all 3 free designs
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Get in touch with our team to unlock unlimited AI room designs and a
          personalised consultation.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center w-full py-3 rounded-md font-semibold text-sm tracking-wide text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: GOLD }}
        >
          Contact us
        </Link>
        <button
          onClick={onDismiss}
          className="block w-full mt-3 text-xs text-gray-400 hover:text-gray-700 transition-colors"
        >
          Back to preferences
        </button>
      </div>
    </motion.div>
  );
}

export default function AiRoomTool({ onClose }: { onClose?: () => void }) {
  const identity = useAiRoomIdentity();
  const { user: authUser, checkAuth } = useAuth();
  const [showPasswordNudge, setShowPasswordNudge] = useState(false);
  const [pendingPostOtpNudge, setPendingPostOtpNudge] = useState(false);
  const [aiRoomToken, setAiRoomToken] = useState<string | null>(null);
  const [showGate, setShowGate] = useState(false);
  const [showLimitReached, setShowLimitReached] = useState(false);

  // Resolve the bearer token whenever the identity changes.
  // Keying on identity.identity (string) + identity.email catches switches
  // between session/OTP users that don't change the isAuthed boolean.
  useEffect(() => {
    setAiRoomToken(getAiRoomBearer());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity.isAuthed, identity.identity, identity.email]);

  const [step, setStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedPalette, setSelectedPalette] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<string | null>(null);

  const [matchedProducts, setMatchedProducts] = useState<AiRoomProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [generatedJobId, setGeneratedJobId] = useState<string | null>(null);
  const [generatedPositions, setGeneratedPositions] = useState<AiRoomPosition[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<AiRoomErrorState | null>(null);
  const [matchStage, setMatchStage] = useState(0);
  const [runKey, setRunKey] = useState(0);

  const uploadedImageRef = useRef<string | null>(null);
  useEffect(() => { uploadedImageRef.current = uploadedImage; }, [uploadedImage]);
  useEffect(() => {
    return () => { if (uploadedImageRef.current) URL.revokeObjectURL(uploadedImageRef.current); };
  }, []);

  const handleFile = useCallback((file: File) => {
    setUploadedImage((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(file); });
    setUploadedFile(file);
  }, []);

  const goToStep = (s: number) => setStep(s);

  const runMatchProducts = useCallback(async (file: File) => {
    const opts = {
      style: selectedStyle,
      colour_palette: selectedPalette,
      room_type: selectedRoomType,
      budget_range: selectedBudget,
    };

    const startedAt = Date.now();
    setMatchStage(0);
    setProductsLoading(true);
    setProductsError(null);
    setMatchedProducts([]);
    setGeneratedImageUrl(null);
    setGeneratedJobId(null);
    setGeneratedPositions(null);
    setGenerationError(null);

    setMatchStage(1);

    try {
      const matchResult = await matchProducts(file, opts);
      setMatchedProducts(matchResult.products);
      setMatchStage(2);

      const duration_ms = Date.now() - startedAt;
      trackEvent("ai_room_v2_match_completed", { duration_ms, count: matchResult.products.length });
    } catch (err: unknown) {
      // Handle expired/missing OTP token — drop it and bounce the user back
      // to the gate so they can re-verify instead of getting stuck on an
      // error message they can't act on.
      if (err instanceof AiRoomError && err.code === "OTP_REQUIRED") {
        identity.invalidateOtp();
        setShowGate(true);
        goToStep(2);
        setMatchStage(0);
        setProductsLoading(false);
        return;
      }
      if (err instanceof AiRoomError && err.code === "NO_CREDITS_REMAINING") {
        setShowLimitReached(true);
        goToStep(2);
        setMatchStage(0);
        setProductsLoading(false);
        identity.refreshCredits();
        trackEvent("ai_room_credits_exhausted", { identity: identity.identity, via: "match" });
        return;
      }
      const message = friendlyAiRoomMessage(err, "Something went wrong. Please try again.");
      setProductsError(message);
      setMatchStage(2);
      trackEvent("ai_room_v2_match_failed", { error: message });
    } finally {
      setProductsLoading(false);
    }
  }, [selectedStyle, selectedPalette, selectedRoomType, selectedBudget, identity]);

  const generatingRef = useRef(false);
  const generateAbortRef = useRef<AbortController | null>(null);
  // Tracks whether the tool is still mounted so async completion paths
  // can avoid setState after the user closed the modal mid-flight.
  const isMountedRef = useRef(true);

  const cancelInFlightGenerate = useCallback((reason: "user_cancel" | "timeout") => {
    if (generateAbortRef.current) {
      generateAbortRef.current.abort(reason);
      generateAbortRef.current = null;
    }
  }, []);

  // Abort any in-flight generate when the tool unmounts (modal closes, etc.)
  // and flip the mounted flag so async finally blocks don't update state.
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (generateAbortRef.current) {
        generateAbortRef.current.abort("user_cancel");
        generateAbortRef.current = null;
      }
    };
  }, []);

  const runGenerateDesign = useCallback(async () => {
    if (!uploadedFile) return;
    if (generatingRef.current) return;
    // Use every matched product — the user no longer hand-picks pieces.
    const chosen = matchedProducts;
    if (chosen.length === 0) return;
    generatingRef.current = true;

    const startedAt = Date.now();
    setIsGenerating(true);
    setGenerationError(null);
    setGeneratedImageUrl(null);
    setGeneratedJobId(null);
    setGeneratedPositions(null);

    trackEvent("ai_room_v2_generate_started", {
      product_count: chosen.length,
      style: selectedStyle,
      palette: selectedPalette,
      room_type: selectedRoomType,
    });

    // Abort any prior in-flight request before starting a new one.
    if (generateAbortRef.current) {
      generateAbortRef.current.abort("user_cancel");
    }
    const controller = new AbortController();
    generateAbortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort("timeout"), 90_000);

    try {
      const result = await generateDesign(uploadedFile, {
        style: selectedStyle,
        colour_palette: selectedPalette,
        room_type: selectedRoomType,
        products: chosen,
        signal: controller.signal,
      });

      if (!result.image_url && !result.job_id) {
        if (isMountedRef.current) setGenerationError({ code: "EMPTY_RESPONSE", message: "AI generation returned no image. Please try again." });
        trackEvent("ai_room_v2_generate_failed", { via: "sync", error: "EMPTY_RESPONSE" });
        return;
      }

      if (isMountedRef.current) {
        setGeneratedImageUrl(result.image_url);
        setGeneratedJobId(result.job_id);
        setGeneratedPositions(result.positions);
      }

      const duration_ms = Date.now() - startedAt;
      if (result.image_url) {
        trackEvent("ai_room_v2_generate_completed", { via: "sync", duration_ms });
      } else if (result.job_id) {
        trackEvent("ai_room_v2_generate_queued", { job_id: result.job_id, duration_ms });
      }
      // Pull the new balance from the server so the credits badge updates.
      identity.refreshCredits();
    } catch (err: unknown) {
      // Silently swallow user-cancelled requests (e.g. modal closed,
      // back-to-furniture clicked, or a fresh generate-attempt aborted us).
      if (err instanceof AiRoomError && err.code === "CANCELLED") {
        return;
      }
      // Hard-stop the flow on credit/auth failures with the dedicated panel.
      if (err instanceof AiRoomError && err.code === "NO_CREDITS_REMAINING") {
        if (isMountedRef.current) {
          setShowLimitReached(true);
          goToStep(2);
        }
        identity.refreshCredits();
        trackEvent("ai_room_credits_exhausted", { identity: identity.identity, via: "generate" });
        return;
      }
      if (err instanceof AiRoomError && err.code === "OTP_REQUIRED") {
        identity.invalidateOtp();
        if (isMountedRef.current) {
          setShowGate(true);
          goToStep(2);
        }
        return;
      }
      const message = friendlyAiRoomMessage(err, "Could not generate your room. Please try again.");
      const errCode = err instanceof AiRoomError ? err.code : "UNKNOWN";
      if (isMountedRef.current) setGenerationError({ code: errCode, message });
      trackEvent("ai_room_v2_generate_failed", { via: "sync", error: errCode });
    } finally {
      clearTimeout(timeoutId);
      if (generateAbortRef.current === controller) generateAbortRef.current = null;
      if (isMountedRef.current) setIsGenerating(false);
      generatingRef.current = false;
    }
  }, [uploadedFile, matchedProducts, selectedStyle, selectedPalette, selectedRoomType, identity]);

  const startProcessingNow = useCallback(() => {
    if (!uploadedFile) return;
    trackEvent("ai_room_analysis_started", { style: selectedStyle, palette: selectedPalette, budget: selectedBudget, room_type: selectedRoomType, source: "v2" });
    trackEvent("ai_room_v2_analysis_started", { style: selectedStyle, palette: selectedPalette, budget: selectedBudget, room_type: selectedRoomType });
    setRunKey((k) => k + 1);
    setMatchStage(0);
    goToStep(3);
    runMatchProducts(uploadedFile);
  }, [uploadedFile, selectedStyle, selectedPalette, selectedBudget, selectedRoomType, runMatchProducts]);

  const handleStartProcessing = useCallback(() => {
    if (!uploadedFile) return;
    // Logged-in users skip the gate. Anonymous users must verify their email
    // first; once they have a verified token we still enforce the credit cap.
    if (!identity.isAuthed) {
      setShowGate(true);
      return;
    }
    startProcessingNow();
  }, [uploadedFile, identity.isAuthed, identity.identity, startProcessingNow]);

  const handleGateVerified = useCallback(() => {
    setShowGate(false);
    startProcessingNow();
    // Mark that a post-OTP nudge decision is pending. The decision itself is
    // taken in an effect that watches `authUser`, so we read fresh state
    // (avoiding the stale-closure issue where `authUser` hasn't hydrated yet
    // by the time `verifyEmailOtp` resolves). Non-blocking — the generation
    // flow continues regardless.
    setPendingPostOtpNudge(true);
    void checkAuth().catch(() => {});
  }, [startProcessingNow, checkAuth]);

  // Decide whether to surface the post-OTP password nudge once the auth user
  // has hydrated. We re-check dismissal here (not just at render) so a user
  // who dismissed the nudge in a previous session never re-sees it after
  // hydration, and we never flip `showPasswordNudge` on for an already-
  // dismissed or already-passworded account.
  useEffect(() => {
    if (!pendingPostOtpNudge) return;
    if (!authUser?.id) return; // wait until /me returns
    setPendingPostOtpNudge(false);
    if (authUser.has_password === true) return;
    if (wasPasswordNudgeDismissed(authUser.id)) return;
    setShowPasswordNudge(true);
  }, [pendingPostOtpNudge, authUser?.id, authUser?.has_password]);

  // If the user signs out or has_password flips true (e.g. they just set one
  // on /dashboard/security and came back), hide any visible nudge.
  useEffect(() => {
    if (!authUser?.id || authUser.has_password === true) {
      setShowPasswordNudge(false);
    }
  }, [authUser?.id, authUser?.has_password]);

  // After the AI Analysis step finishes matching products, advance straight
  // to the Result step. If matching failed or returned nothing, surface the
  // existing empty/error state on the result screen instead of generating.
  const handleAdvanceToResult = useCallback(() => {
    goToStep(4);
    if (productsError) {
      setGenerationError({ code: "PRODUCTS_ERROR", message: productsError });
      return;
    }
    if (matchedProducts.length === 0) {
      setGenerationError({ code: "NO_PRODUCTS_FOUND", message: "We couldn't find any matching products for your room. Please adjust your preferences and try again." });
      return;
    }
    runGenerateDesign();
  }, [matchedProducts, productsError, runGenerateDesign]);

  const handleLoadDesign = useCallback((job: AiRoomHistoryJob) => {
    setGeneratedImageUrl(job.output_image_url);
    setGeneratedJobId(job.job_id || job.id);
    setUploadedImage(job.input_image_url);
    setSelectedStyle(job.style);
    setSelectedRoomType(job.mode);
    setGenerationError(null);
    setIsGenerating(false);
    setMatchedProducts([]);
    setGeneratedPositions(null);
    setRunKey((k) => k + 1);
    goToStep(4);
    setHistoryPanelOpen(false);
  }, [goToStep]);

  const handleStartNew = () => {
    trackEvent("ai_room_restart_clicked", { source: "v2" });
    trackEvent("ai_room_v2_restart_clicked", {});
    setUploadedImage((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setUploadedFile(null);
    setSelectedStyle(null);
    setSelectedPalette(null);
    setSelectedBudget(null);
    setSelectedRoomType(null);
    setMatchedProducts([]);
    setProductsLoading(false);
    setProductsError(null);
    setGeneratedImageUrl(null);
    setGeneratedJobId(null);
    setGeneratedPositions(null);
    setGenerationError(null);
    setIsGenerating(false);
    setMatchStage(0);
    goToStep(1);
  };

  return (
    <div id="ai-tool" style={{ backgroundColor: BG }}>
      <StepperHeader currentStep={step} />
      {showPasswordNudge &&
        identity.isAuthed &&
        authUser?.id &&
        authUser.has_password !== true &&
        !wasPasswordNudgeDismissed(authUser.id) && (
          <PasswordNudgeBanner
            userId={authUser.id}
            source="ai_room"
            onDismiss={() => setShowPasswordNudge(false)}
          />
        )}
      <AiRoomErrorBoundary onClose={onClose} onRetry={runGenerateDesign}>
      <AnimatePresence mode="wait">
        {step === 1 && (
          <UploadStep
            key="step1"
            uploadedImage={uploadedImage}
            onFile={handleFile}
            onNext={() => { trackEvent("ai_room_v2_upload_next_clicked", {}); goToStep(2); }}
          />
        )}
        {step === 2 && !showGate && !showLimitReached && (
          <PreferencesStep
            key="step2"
            selectedStyle={selectedStyle}
            selectedPalette={selectedPalette}
            selectedBudget={selectedBudget}
            selectedRoomType={selectedRoomType}
            onSelectStyle={setSelectedStyle}
            onSelectPalette={setSelectedPalette}
            onSelectBudget={setSelectedBudget}
            onSelectRoomType={setSelectedRoomType}
            onBack={() => goToStep(1)}
            onNext={handleStartProcessing}
            creditsRemaining={identity.creditsRemaining}
            creditsLimit={identity.creditsLimit}
            showCredits={identity.isAuthed}
          />
        )}
        {step === 2 && showGate && !showLimitReached && (
          <AiRoomGate
            key="gate"
            requestOtp={identity.requestOtp}
            verifyOtp={identity.verifyOtp}
            onVerified={handleGateVerified}
            onCancel={() => setShowGate(false)}
          />
        )}
        {step === 2 && showLimitReached && (
          <LimitReachedPanel
            key="limit"
            onDismiss={() => setShowLimitReached(false)}
          />
        )}
        {step === 3 && (
          <ProcessingStep
            key="step3"
            uploadedImage={uploadedImage}
            matchStage={matchStage}
            onAdvanceToResult={handleAdvanceToResult}
          />
        )}
        {step === 4 && (
          <ResultStep
            key={`step4-run-${runKey}`}
            products={matchedProducts}
            selectedFurniture={matchedProducts.map((p) => p.id)}
            generatedImageUrl={generatedImageUrl}
            jobId={generatedJobId}
            positions={generatedPositions}
            uploadedImage={uploadedImage}
            generationError={generationError}
            isGenerating={isGenerating}
            onRetryGenerate={runGenerateDesign}
            onStartNew={handleStartNew}
            onBack={() => { cancelInFlightGenerate("user_cancel"); goToStep(2); }}
            token={aiRoomToken}
            onPollTerminal={() => { identity.refreshCredits(); }}
            onLoadDesign={handleLoadDesign}
          />
        )}
      </AnimatePresence>
      </AiRoomErrorBoundary>
    </div>
  );
}
