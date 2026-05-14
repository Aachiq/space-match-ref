"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { trackEvent } from "@/lib/analytics";
import {
  Upload,
  Camera,
  Sparkles,
  Palette,
  Sofa,
  Wand2,
  Image as ImageIcon,
  CheckCircle,
  Circle,
  Loader2,
  ArrowLeft,
  Download,
  Share2,
  Info,
  Star,
  ShoppingCart,
  Phone,
  Lightbulb,
} from "lucide-react";

const AMBER = "#E07B2A";
const GOLD = "#C9A96E";
const BG = "#FAFAF8";
const TEXT = "#1A1A1A";

const MOCK_PRODUCTS = [
  { id: 1, name: "Velvet Curve Sofa", brand: "Marahb Living", price: 12500, category: "Sofas", recommended: true, color: "#8B6F47" },
  { id: 2, name: "Marble Accent Chair", brand: "Casa Elite", price: 4800, category: "Chairs", recommended: false, color: "#D4C5A9" },
  { id: 3, name: "Brass Floor Lamp", brand: "Lumière", price: 3200, category: "Lighting", recommended: true, color: "#C9A96E" },
  { id: 4, name: "Walnut Coffee Table", brand: "Nordic Craft", price: 6700, category: "Tables", recommended: false, color: "#5C4033" },
  { id: 5, name: "Linen Lounge Chair", brand: "Marahb Living", price: 5900, category: "Chairs", recommended: true, color: "#E8DCC8" },
  { id: 6, name: "Crystal Pendant Light", brand: "Lumière", price: 8400, category: "Lighting", recommended: false, color: "#F5F0E8" },
  { id: 7, name: "Leather Sectional Sofa", brand: "Casa Elite", price: 18900, category: "Sofas", recommended: false, color: "#3E2723" },
  { id: 8, name: "Onyx Side Table", brand: "Nordic Craft", price: 3100, category: "Tables", recommended: true, color: "#1A1A1A" },
];

const CATEGORIES = ["All", "Sofas", "Chairs", "Tables", "Lighting"];

const COLOR_PALETTE = [
  { name: "Warm Sand", hex: "#D4C5A9" },
  { name: "Deep Walnut", hex: "#5C4033" },
  { name: "Soft Ivory", hex: "#F5F0E8" },
  { name: "Burnished Gold", hex: "#C9A96E" },
  { name: "Charcoal", hex: "#3A3A3A" },
];

const stepVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3, ease: "easeIn" } },
};

function ProgressBar({ step }: { step: number }) {
  const totalSteps = 4;
  const pct = (step / totalSteps) * 100;
  return (
    <div className="sticky top-0 z-[48] h-1 w-full" style={{ backgroundColor: "#e5e5e5" }}>
      <motion.div
        className="h-full"
        style={{ backgroundColor: AMBER }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      />
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      onClick={onClick}
      aria-label="Go back"
      className="fixed left-4 z-[49] flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-lg border border-gray-200 text-sm font-medium hover:shadow-xl transition-shadow"
      style={{ color: TEXT, top: "6.5rem" }}
    >
      <ArrowLeft size={16} />
      Back
    </motion.button>
  );
}

function Step1Landing({ onStart }: { onStart: (entryPoint: string) => void }) {
  const features = [
    { icon: <Camera size={24} />, label: "Upload Photo" },
    { icon: <Wand2 size={24} />, label: "AI Analysis" },
    { icon: <Palette size={24} />, label: "Style Match" },
    { icon: <Sofa size={24} />, label: "Furniture Fit" },
    { icon: <Sparkles size={24} />, label: "Dream Room" },
  ];

  const partners = ["MARAHB", "CASA ELITE", "LUMIÈRE", "NORDIC CRAFT", "ARTISAN HOME"];

  return (
    <motion.div variants={stepVariants} initial="initial" animate="animate" exit="exit">
      <div
        className="relative w-full flex items-center justify-center overflow-hidden"
        style={{
          minHeight: "70vh",
          background: "linear-gradient(135deg, #1a1a1a 0%, #2d1f0e 40%, #3d2a14 70%, #1a1a1a 100%)",
        }}
      >
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, rgba(224,123,42,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(201,169,110,0.3) 0%, transparent 50%)",
        }} />
        <div className="relative z-10 text-center px-4 py-20 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="text-sm uppercase tracking-[0.3em] mb-4" style={{ color: GOLD }}>
              AI-Powered Design Experience
            </p>
            <h1
              className="text-4xl md:text-6xl font-bold mb-6 leading-tight"
              style={{ fontFamily: "var(--font-playfair)", color: "#fff" }}
            >
              Marahb Virtual<br />Room Designer
            </h1>
            <p className="text-lg md:text-xl mb-10 max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.7)" }}>
              Transform your space with AI. Upload a photo, and let our intelligent designer
              curate the perfect furniture for your room.
            </p>
            <button
              onClick={() => onStart("hero")}
              className="px-8 py-4 text-white font-semibold rounded-md text-lg transition-all hover:scale-105 hover:shadow-xl"
              style={{ backgroundColor: AMBER }}
            >
              Start Designing
            </button>
          </motion.div>
        </div>
      </div>

      <div className="py-12 px-4" style={{ backgroundColor: BG }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="flex flex-col items-center gap-2 text-center"
              >
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${AMBER}15`, color: AMBER }}
                >
                  {f.icon}
                </div>
                <span className="text-xs font-medium" style={{ color: TEXT }}>{f.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-8 border-t border-b border-gray-100" style={{ backgroundColor: "#fff" }}>
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-center text-xs uppercase tracking-widest text-gray-400 mb-6">
            Trusted Partner Brands
          </p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-12">
            {partners.map((p) => (
              <span key={p} className="text-sm font-semibold tracking-wider text-gray-300">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="py-16 px-4" style={{ backgroundColor: BG }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-2xl md:text-3xl font-bold text-center mb-3"
            style={{ fontFamily: "var(--font-playfair)", color: TEXT }}
          >
            Room Transformations
          </h2>
          <p className="text-center text-gray-500 mb-10 max-w-lg mx-auto">
            See how our AI designer transforms ordinary rooms into extraordinary spaces
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Modern Living Room", style: "Contemporary" },
              { title: "Luxury Bedroom", style: "Classic Elegance" },
            ].map((card, i) => (
              <div
                key={card.title}
                className="rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm"
              >
                <div className="grid grid-cols-2">
                  <div className="relative aspect-[4/3]" style={{ backgroundColor: i === 0 ? "#e8e0d4" : "#d4c5a9" }}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <ImageIcon size={32} className="mx-auto mb-2 text-gray-400" />
                        <span className="text-xs text-gray-400">Before</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative aspect-[4/3]" style={{ backgroundColor: i === 0 ? "#c9a96e33" : "#e07b2a22" }}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Sparkles size={32} className="mx-auto mb-2" style={{ color: AMBER }} />
                        <span className="text-xs" style={{ color: AMBER }}>After</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold" style={{ color: TEXT }}>{card.title}</h3>
                  <p className="text-sm text-gray-500">{card.style}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Step2Upload({
  onSelectFile,
  onNext,
  uploadedImage,
}: {
  onSelectFile: (file: File) => void;
  onNext: () => void;
  uploadedImage: string | null;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const nextUploadMethodRef = useRef<"file_picker" | "camera">("file_picker");

  const handleFile = useCallback(
    (file: File, method: "drag_drop" | "file_picker" | "camera") => {
      trackEvent("ai_room_image_upload_started", { method });
      if (file && file.type.startsWith("image/")) {
        setFileName(file.name);
        onSelectFile(file);
        trackEvent("ai_room_image_uploaded", {
          file_size_kb: Math.round(file.size / 1024),
          mime_type: file.type,
        });
      } else {
        trackEvent("ai_room_image_upload_failed", {
          error_message: "invalid_file_type",
          reason: file ? file.type : "no_file",
        });
      }
    },
    [onSelectFile]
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

  const tips = [
    { icon: <Lightbulb size={20} />, title: "Good Lighting", desc: "Natural light works best for accurate results" },
    { icon: <ImageIcon size={20} />, title: "Wide Angle", desc: "Capture the full room for better furniture placement" },
    { icon: <Camera size={20} />, title: "Steady Shot", desc: "Keep the camera level and avoid blur" },
  ];

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="py-12 px-4"
      style={{ backgroundColor: BG, minHeight: "80vh" }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-8 text-sm text-gray-400">
          <span style={{ color: AMBER }} className="font-medium">Upload</span>
          <span>→</span>
          <span>Processing</span>
          <span>→</span>
          <span>Results</span>
        </div>

        <h2
          className="text-2xl md:text-3xl font-bold mb-2"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT }}
        >
          Upload Your Room
        </h2>
        <p className="text-gray-500 mb-8">
          Share a photo of your space and let AI work its magic
        </p>

        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className="relative border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer"
          style={{
            borderColor: isDragging ? AMBER : "#d1d5db",
            backgroundColor: isDragging ? `${AMBER}08` : "#fff",
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file, nextUploadMethodRef.current);
              nextUploadMethodRef.current = "file_picker";
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file, "camera");
            }}
          />

          {uploadedImage ? (
            <div className="space-y-4">
              <img
                src={uploadedImage}
                alt="Uploaded room"
                className="max-h-64 mx-auto rounded-lg object-contain"
              />
              <p className="text-sm text-gray-500">{fileName}</p>
              <p className="text-xs" style={{ color: AMBER }}>Click or drag to replace</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: `${AMBER}15` }}
              >
                <Upload size={28} style={{ color: AMBER }} />
              </div>
              <div>
                <p className="font-semibold text-lg" style={{ color: TEXT }}>
                  Drag & drop your room photo
                </p>
                <p className="text-sm text-gray-400 mt-1">or click to browse</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => {
              nextUploadMethodRef.current = "file_picker";
              fileInputRef.current?.click();
            }}
            className="flex-1 py-3 rounded-md border-2 font-medium text-sm flex items-center justify-center gap-2 transition-colors hover:bg-gray-50"
            style={{ borderColor: AMBER, color: AMBER }}
          >
            <Upload size={16} />
            Browse Files
          </button>
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex-1 py-3 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 text-white"
            style={{ backgroundColor: AMBER }}
          >
            <Camera size={16} />
            Take Photo
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-3">
          Accepted formats: JPG, PNG, WebP · Max size: 20MB
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mt-10">
          {tips.map((tip) => (
            <div key={tip.title} className="bg-white rounded-lg p-5 border border-gray-100 shadow-sm">
              <div className="mb-3" style={{ color: AMBER }}>{tip.icon}</div>
              <h4 className="font-semibold text-sm mb-1" style={{ color: TEXT }}>{tip.title}</h4>
              <p className="text-xs text-gray-500">{tip.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <p className="text-sm font-medium text-gray-400 mb-4">Before & After Examples</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg overflow-hidden aspect-video flex items-center justify-center" style={{ backgroundColor: "#e8e0d4" }}>
              <div className="text-center">
                <ImageIcon size={24} className="mx-auto mb-1 text-gray-400" />
                <span className="text-xs text-gray-400">Before</span>
              </div>
            </div>
            <div className="rounded-lg overflow-hidden aspect-video flex items-center justify-center" style={{ backgroundColor: `${GOLD}33` }}>
              <div className="text-center">
                <Sparkles size={24} className="mx-auto mb-1" style={{ color: AMBER }} />
                <span className="text-xs" style={{ color: AMBER }}>After</span>
              </div>
            </div>
          </div>
        </div>

        {uploadedImage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 text-center"
          >
            <button
              onClick={onNext}
              className="px-8 py-3.5 rounded-md text-white font-semibold text-base transition-all hover:scale-105 hover:shadow-lg"
              style={{ backgroundColor: AMBER }}
            >
              Next: AI Transformation
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function Step3Processing({
  uploadedImage,
  onComplete,
  onRetry,
}: {
  uploadedImage: string | null;
  onComplete: () => void;
  onRetry: () => void;
}) {
  const [activeCheck, setActiveCheck] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const checks = [
    "Analyzing room dimensions & layout",
    "Detecting existing furniture & decor",
    "Matching style preferences",
    "Generating design suggestions",
  ];

  useEffect(() => {
    const startedAt = Date.now();
    if (!uploadedImage) {
      trackEvent("ai_room_analysis_failed", {
        error_message: "missing_image",
        error_code: "missing_image",
        duration_ms: 0,
      });
      setError("We couldn't find your uploaded image. Please try again.");
      return;
    }
    const t1 = setTimeout(() => setActiveCheck(1), 800);
    const t2 = setTimeout(() => setActiveCheck(2), 1600);
    const t3 = setTimeout(() => setActiveCheck(3), 2400);
    const t4 = setTimeout(() => {
      trackEvent("ai_room_analysis_completed", {
        recommendation_count: MOCK_PRODUCTS.filter((p) => p.recommended).length,
        duration_ms: Date.now() - startedAt,
      });
      onComplete();
    }, 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete, uploadedImage]);

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="py-16 px-4 flex items-center justify-center"
      style={{ backgroundColor: BG, minHeight: "80vh" }}
    >
      <div className="max-w-md w-full text-center">
        {error && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-left">
            <p className="text-sm font-semibold text-red-700 mb-1">Analysis failed</p>
            <p className="text-xs text-red-600 mb-3">{error}</p>
            <button
              onClick={onRetry}
              className="px-4 py-2 rounded-md text-white text-sm font-medium"
              style={{ backgroundColor: AMBER }}
            >
              Try again
            </button>
          </div>
        )}
        <div className="relative mx-auto mb-10 rounded-xl overflow-hidden shadow-lg" style={{ maxWidth: 320 }}>
          {uploadedImage ? (
            <img src={uploadedImage} alt="Processing" className="w-full aspect-[4/3] object-cover" />
          ) : (
            <div className="w-full aspect-[4/3] flex items-center justify-center" style={{ backgroundColor: "#e8e0d4" }}>
              <ImageIcon size={48} className="text-gray-300" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${AMBER}cc` }}
            >
              <Loader2 size={28} className="text-white animate-spin" />
            </motion.div>
          </div>
        </div>

        <h2
          className="text-xl font-bold mb-6"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT }}
        >
          Designing Your Room
        </h2>

        <div className="space-y-4 text-left max-w-xs mx-auto">
          {checks.map((check, i) => (
            <motion.div
              key={check}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: i <= activeCheck ? 1 : 0.4 }}
              className="flex items-center gap-3"
            >
              {i < activeCheck ? (
                <CheckCircle size={20} style={{ color: "#22c55e" }} />
              ) : i === activeCheck ? (
                <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Circle size={20} style={{ color: AMBER }} />
                </motion.div>
              ) : (
                <Circle size={20} className="text-gray-300" />
              )}
              <span
                className="text-sm font-medium"
                style={{ color: i <= activeCheck ? TEXT : "#9ca3af" }}
              >
                {check}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function Step4AFurniture({
  selectedFurniture,
  onToggle,
  onViewDesign,
}: {
  selectedFurniture: number[];
  onToggle: (id: number) => void;
  onViewDesign: () => void;
}) {
  const [activeCategory, setActiveCategory] = useState("All");

  const handleCategoryChange = (cat: string) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    trackEvent("ai_room_category_filter_changed", { category: cat });
  };

  const filtered =
    activeCategory === "All"
      ? MOCK_PRODUCTS
      : MOCK_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="py-12 px-4 pb-28"
      style={{ backgroundColor: BG, minHeight: "80vh" }}
    >
      <div className="max-w-4xl mx-auto">
        <h2
          className="text-2xl md:text-3xl font-bold mb-2"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT }}
        >
          Select Your Furniture
        </h2>
        <p className="text-gray-500 mb-6">
          Choose pieces that match your style. Our AI recommends the best fits for your room.
        </p>

        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className="px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all"
              style={{
                backgroundColor: activeCategory === cat ? AMBER : "#fff",
                color: activeCategory === cat ? "#fff" : "#6b7280",
                border: `1px solid ${activeCategory === cat ? AMBER : "#e5e7eb"}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {filtered.map((product) => {
            const isSelected = selectedFurniture.includes(product.id);
            return (
              <motion.div
                key={product.id}
                layout
                className="bg-white rounded-xl overflow-hidden border shadow-sm transition-all"
                style={{
                  borderColor: isSelected ? AMBER : "#e5e7eb",
                  boxShadow: isSelected ? `0 0 0 2px ${AMBER}33` : undefined,
                }}
              >
                <div className="relative aspect-[16/10] flex items-center justify-center" style={{ backgroundColor: `${product.color}22` }}>
                  <Sofa size={48} style={{ color: product.color }} />
                  {product.recommended && (
                    <span
                      className="absolute top-3 left-3 px-2 py-1 rounded text-xs font-semibold text-white flex items-center gap-1"
                      style={{ backgroundColor: AMBER }}
                    >
                      <Star size={10} fill="white" /> RECOMMENDED
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-semibold text-sm" style={{ color: TEXT }}>{product.name}</h3>
                      <p className="text-xs text-gray-400">{product.brand}</p>
                    </div>
                    <span className="font-bold text-sm" style={{ color: TEXT }}>
                      AED {product.price.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const nextSelected = !isSelected;
                      trackEvent("ai_room_recommendation_toggled", {
                        product_id: product.id,
                        selected: nextSelected,
                      });
                      if (nextSelected) {
                        trackEvent("ai_room_product_added_to_cart", {
                          product_id: product.id,
                          product_name: product.name,
                          price: product.price,
                        });
                      }
                      onToggle(product.id);
                    }}
                    className="mt-3 w-full py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: isSelected ? AMBER : "transparent",
                      color: isSelected ? "#fff" : AMBER,
                      border: `2px solid ${AMBER}`,
                    }}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle size={16} />
                        Added to Room
                      </>
                    ) : (
                      "Add to Room"
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-40 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-500">
              {selectedFurniture.length > 0
                ? `${selectedFurniture.length} item${selectedFurniture.length > 1 ? "s" : ""} selected`
                : "No items selected"}
            </span>
            <p className="font-bold" style={{ color: TEXT }}>
              AED{" "}
              {MOCK_PRODUCTS.filter((p) => selectedFurniture.includes(p.id))
                .reduce((s, p) => s + p.price, 0)
                .toLocaleString()}
            </p>
          </div>
          <button
            onClick={onViewDesign}
            disabled={selectedFurniture.length === 0}
            className="px-8 py-3 rounded-md text-white font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{ backgroundColor: AMBER }}
          >
            View Design
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Step4BResult({
  selectedFurniture,
  uploadedImage,
  onStartNew,
}: {
  selectedFurniture: number[];
  uploadedImage: string | null;
  onStartNew: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"preview" | "description">("preview");
  const selectedProducts = MOCK_PRODUCTS.filter((p) => selectedFurniture.includes(p.id));
  const subtotal = selectedProducts.reduce((s, p) => s + p.price, 0);

  const tabLabels: Record<"preview" | "description", string> = {
    preview: "Room Preview",
    description: "View Description",
  };

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="py-12 px-4"
      style={{ backgroundColor: BG, minHeight: "80vh" }}
    >
      <div className="max-w-5xl mx-auto">
        <h2
          className="text-2xl md:text-3xl font-bold mb-2"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT }}
        >
          Your Dream Room
        </h2>
        <p className="text-gray-500 mb-8">
          Here&apos;s your AI-designed room with the selected furniture pieces
        </p>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-4">
            <div className="flex gap-2 mb-2">
              {(["preview", "description"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-4 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === tab ? AMBER : "#fff",
                    color: activeTab === tab ? "#fff" : "#6b7280",
                    border: `1px solid ${activeTab === tab ? AMBER : "#e5e7eb"}`,
                  }}
                >
                  {tabLabels[tab]}
                </button>
              ))}
            </div>

            <div className="rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm">
              <div
                className="aspect-[16/10] flex items-center justify-center relative"
                style={{
                  backgroundColor: activeTab === "preview" ? `${GOLD}22` : BG,
                }}
              >
                {activeTab === "preview" ? (
                  uploadedImage ? (
                    <div className="relative w-full h-full">
                      <img
                        src={uploadedImage}
                        alt="Your designed room"
                        className="w-full h-full object-cover cursor-zoom-in"
                        onClick={() => {
                          trackEvent('ai_room_image_zoomed', {
                            image_url: uploadedImage,
                            zoom_level: 'fullscreen',
                          });
                          if (typeof window !== 'undefined' && uploadedImage) {
                            window.open(uploadedImage, '_blank', 'noopener,noreferrer');
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex items-center gap-2">
                        <Sparkles size={16} style={{ color: GOLD }} />
                        <span className="text-white text-sm font-medium">
                          {selectedProducts.length} pieces placed
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Sparkles size={48} className="mx-auto mb-3" style={{ color: AMBER }} />
                      <p className="text-sm font-medium" style={{ color: AMBER }}>AI-Designed Room Preview</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {selectedProducts.length} pieces placed
                      </p>
                    </div>
                  )
                ) : (
                  <div className="p-8 text-left space-y-4">
                    <h4 className="font-semibold text-base" style={{ color: TEXT }}>Design Description</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      This AI-generated design blends modern luxury with warm, inviting tones.
                      The selected furniture pieces have been arranged to maximize both
                      aesthetics and functionality, creating a harmonious flow throughout
                      the space.
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Key Highlights</p>
                      <ul className="text-sm text-gray-500 space-y-1.5">
                        <li className="flex items-start gap-2">
                          <CheckCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: AMBER }} />
                          Balanced proportions and spatial harmony
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: AMBER }} />
                          Complementary color palette with warm neutrals
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: AMBER }} />
                          Premium materials for lasting elegance
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  trackEvent('ai_room_design_downloaded', {
                    image_url: uploadedImage || '',
                    format: 'png',
                  });
                  if (typeof window !== 'undefined' && uploadedImage) {
                    const a = document.createElement('a');
                    a.href = uploadedImage;
                    a.download = 'ai-room-design.png';
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-sm hover:bg-gray-50 transition-colors"
              >
                <Download size={14} /> Download
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-sm hover:bg-gray-50 transition-colors">
                <Share2 size={14} /> Share
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-sm hover:bg-gray-50 transition-colors">
                <Info size={14} /> Details
              </button>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs uppercase tracking-wider text-gray-400 font-medium">Design Style</span>
                <span
                  className="text-xs px-3 py-1 rounded-full font-medium"
                  style={{ backgroundColor: `${AMBER}15`, color: AMBER }}
                >
                  Modern Luxury
                </span>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-100">
              <p className="text-xs uppercase tracking-wider text-gray-400 font-medium mb-3">Color Palette</p>
              <div className="flex gap-3 flex-wrap">
                {COLOR_PALETTE.map((c) => (
                  <div key={c.hex} className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full border border-gray-200 shadow-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-xs text-gray-500">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sticky top-28">
              <h3 className="font-bold text-lg mb-4" style={{ fontFamily: "var(--font-playfair)", color: TEXT }}>
                Your Selection
              </h3>

              {selectedProducts.length === 0 ? (
                <p className="text-sm text-gray-400 py-8 text-center">No items selected</p>
              ) : (
                <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-1">
                  {selectedProducts.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 pb-3 border-b border-gray-50">
                      <div
                        className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${p.color}22` }}
                      >
                        <Sofa size={20} style={{ color: p.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: TEXT }}>{p.name}</p>
                        <p className="text-xs text-gray-400">{p.brand}</p>
                      </div>
                      <span className="text-sm font-bold whitespace-nowrap" style={{ color: TEXT }}>
                        AED {p.price.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>AED {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-lg" style={{ color: TEXT }}>
                  <span>Total</span>
                  <span>AED {subtotal.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={() =>
                  trackEvent("ai_room_add_all_to_cart_clicked", {
                    item_count: selectedProducts.length,
                    total_value: subtotal,
                  })
                }
                className="mt-5 w-full py-3.5 rounded-md text-white font-semibold transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                style={{ backgroundColor: AMBER }}
              >
                <ShoppingCart size={18} />
                Add All to Cart
              </button>
            </div>
          </div>
        </div>

        <div
          className="mt-12 rounded-xl p-8 md:p-12 text-center"
          style={{ background: `linear-gradient(135deg, #1a1a1a 0%, #2d1f0e 100%)` }}
        >
          <h3
            className="text-2xl font-bold text-white mb-3"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Need Professional Assistance?
          </h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Our interior design experts can help bring your vision to life with personalized
            consultations and custom solutions.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              className="px-6 py-3 rounded-md text-white font-semibold flex items-center justify-center gap-2"
              style={{ backgroundColor: AMBER }}
            >
              <Phone size={16} />
              Book a Consultation
            </button>
            <button
              onClick={onStartNew}
              className="px-6 py-3 rounded-md font-semibold flex items-center justify-center gap-2 border-2 border-white/30 text-white hover:bg-white/10 transition-colors"
            >
              Start New Design
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const RATE_LIMIT_KEY = "ai_room_usage";
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function getRateLimitState(): { timestamps: number[] } {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return { timestamps: [] };
    return JSON.parse(raw);
  } catch {
    return { timestamps: [] };
  }
}

function recordUsage(): void {
  const now = Date.now();
  const state = getRateLimitState();
  const fresh = state.timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  fresh.push(now);
  localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify({ timestamps: fresh }));
}

function checkRateLimit(): { allowed: boolean; resetInMs: number; usedCount: number } {
  const now = Date.now();
  const state = getRateLimitState();
  const fresh = state.timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (fresh.length < RATE_LIMIT_MAX) {
    return { allowed: true, resetInMs: 0, usedCount: fresh.length };
  }
  const oldest = Math.min(...fresh);
  const resetInMs = RATE_LIMIT_WINDOW_MS - (now - oldest);
  return { allowed: false, resetInMs, usedCount: fresh.length };
}

function formatTimeLeft(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

function RateLimitModal({ resetInMs, onClose }: { resetInMs: number; onClose: () => void }) {
  const [timeLeft, setTimeLeft] = useState(resetInMs);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1000;
        if (next <= 0) { clearInterval(interval); return 0; }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: "#1a1a1a", border: `1px solid ${GOLD}30` }}
      >
        <div className="px-8 py-10 text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ backgroundColor: `${AMBER}18` }}
          >
            <Loader2 size={32} style={{ color: AMBER }} className={timeLeft > 0 ? "animate-spin" : ""} />
          </div>
          <h2
            className="text-2xl font-bold mb-3"
            style={{ fontFamily: "var(--font-playfair)", color: "#fff" }}
          >
            Hourly Limit Reached
          </h2>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
            You've used all <span style={{ color: GOLD }}>{RATE_LIMIT_MAX} free designs</span> for
            this hour. Please wait for your limit to reset before starting a new session.
          </p>

          {timeLeft > 0 ? (
            <div
              className="rounded-xl px-6 py-4 mb-6"
              style={{ backgroundColor: `${GOLD}12`, border: `1px solid ${GOLD}30` }}
            >
              <p className="text-xs uppercase tracking-widest mb-1" style={{ color: GOLD }}>
                Resets in
              </p>
              <p className="text-3xl font-bold tabular-nums" style={{ color: "#fff" }}>
                {formatTimeLeft(timeLeft)}
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl px-6 py-4 mb-6"
              style={{ backgroundColor: `${GOLD}12`, border: `1px solid ${GOLD}30` }}
            >
              <p className="text-sm font-semibold" style={{ color: GOLD }}>
                Your limit has reset — you're ready to design again!
              </p>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-3 rounded-md font-semibold text-white transition-all hover:opacity-90"
            style={{ backgroundColor: timeLeft <= 0 ? AMBER : "#2a2a2a" }}
          >
            {timeLeft <= 0 ? "Start Designing" : "Got it"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AIRoomPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedFurniture, setSelectedFurniture] = useState<number[]>([]);
  const [subStep, setSubStep] = useState<"A" | "B">("A");
  const uploadedImageRef = useRef<string | null>(null);
  const [rateLimitModal, setRateLimitModal] = useState<{ show: boolean; resetInMs: number }>({ show: false, resetInMs: 0 });

  useEffect(() => {
    uploadedImageRef.current = uploadedImage;
  }, [uploadedImage]);

  useEffect(() => {
    return () => {
      if (uploadedImageRef.current) URL.revokeObjectURL(uploadedImageRef.current);
    };
  }, []);

  const handleSelectFile = useCallback((file: File) => {
    setUploadedImage((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }, []);

  const handleAdvanceToProcessing = useCallback(() => {
    trackEvent("ai_room_analysis_started", {
      has_image: Boolean(uploadedImageRef.current),
    });
    setCurrentStep(3);
  }, []);

  const handleToggleFurniture = useCallback((id: number) => {
    setSelectedFurniture((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const handleProcessingComplete = useCallback(() => {
    setCurrentStep(4);
    setSubStep("A");
  }, []);

  const handleBack = useCallback(() => {
    if (currentStep === 4 && subStep === "B") {
      setSubStep("A");
    } else if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep, subStep]);

  const handleStartNew = useCallback(() => {
    trackEvent("ai_room_restart_clicked", {
      from_step: currentStep === 4 ? (subStep === "B" ? "4B" : "4A") : String(currentStep),
    });
    setUploadedImage((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setSelectedFurniture([]);
    setSubStep("A");
    setCurrentStep(1);
    window.scrollTo(0, 0);
  }, [currentStep, subStep]);

  const handleTryStart = useCallback((entryPoint: string) => {
    const { allowed, resetInMs } = checkRateLimit();
    if (!allowed) {
      trackEvent("ai_room_rate_limited", { entry_point: entryPoint });
      setRateLimitModal({ show: true, resetInMs });
      return;
    }
    recordUsage();
    trackEvent("ai_room_started", { entry_point: entryPoint });
    setCurrentStep(2);
  }, []);

  const effectiveStep = currentStep === 4 ? (subStep === "A" ? 3.5 : 4) : currentStep;

  return (
    <div className="relative" style={{ backgroundColor: BG }}>
      <ProgressBar step={effectiveStep} />
      {currentStep > 1 && <BackButton onClick={handleBack} />}
      <AnimatePresence>
        {rateLimitModal.show && (
          <RateLimitModal
            key="rate-limit-modal"
            resetInMs={rateLimitModal.resetInMs}
            onClose={() => setRateLimitModal({ show: false, resetInMs: 0 })}
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <Step1Landing
            key="step1"
            onStart={(entryPoint) => {
              handleTryStart(entryPoint);
            }}
          />
        )}
        {currentStep === 2 && (
          <Step2Upload key="step2" onSelectFile={handleSelectFile} onNext={handleAdvanceToProcessing} uploadedImage={uploadedImage} />
        )}
        {currentStep === 3 && (
          <Step3Processing
            key="step3"
            uploadedImage={uploadedImage}
            onComplete={handleProcessingComplete}
            onRetry={() => setCurrentStep(2)}
          />
        )}
        {currentStep === 4 && subStep === "A" && (
          <Step4AFurniture
            key="step4a"
            selectedFurniture={selectedFurniture}
            onToggle={handleToggleFurniture}
            onViewDesign={() => setSubStep("B")}
          />
        )}
        {currentStep === 4 && subStep === "B" && (
          <Step4BResult
            key="step4b"
            selectedFurniture={selectedFurniture}
            uploadedImage={uploadedImage}
            onStartNew={handleStartNew}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
