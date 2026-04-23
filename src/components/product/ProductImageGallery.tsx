"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { trackEvent } from "@/lib/analytics";

interface Props {
  images: string[];
  name: string;
  hasDiscount: boolean;
  discountPercent: number;
  productId?: string;
}

export default function ProductImageGallery({ images, name, hasDiscount, discountPercent, productId }: Props) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setZoomPosition({
      x: ((e.clientX - left) / width) * 100,
      y: ((e.clientY - top) / height) * 100,
    });
  };

  const currentImage = images[selectedImage] || images[0] || "";

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-3 relative"
    >
      {hasDiscount && (
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-gray-900/80 text-white text-[10px] px-3 py-1 font-medium tracking-widest uppercase backdrop-blur-sm">
            {discountPercent}% Off
          </span>
        </div>
      )}

      <div
        className="aspect-[4/3] overflow-hidden bg-[#f7f5f2] relative group cursor-zoom-in border border-gray-100"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
      >
        <img
          src={currentImage}
          alt={name}
          className="w-full h-full object-contain transition-transform duration-200 ease-out"
          style={
            isZoomed
              ? { transform: `scale(2)`, transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%` }
              : {}
          }
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => {
                trackEvent('product_image_thumbnail_clicked', {
                  product_id: productId,
                  product_name: name,
                  image_index: index,
                  image_url: image,
                });
                setSelectedImage(index);
              }}
              className={`aspect-square overflow-hidden bg-[#f7f5f2] border-2 transition-all duration-200 hover:opacity-90 ${
                selectedImage === index
                  ? "border-[#d6ac60] shadow-sm"
                  : "border-transparent hover:border-gray-200"
              }`}
            >
              <img
                src={image}
                alt={`${name} - View ${index + 1}`}
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
