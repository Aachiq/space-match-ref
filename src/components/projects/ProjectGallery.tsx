"use client";

import { useState } from "react";
import Image from "next/image";
import ProjectWishlistButton from "./ProjectWishlistButton";
import type { ProjectDetail } from "@/types/spacematch";

export default function ProjectGallery({ project }: { project: ProjectDetail }) {
  const [currentImageIdx, setCurrentImageIdx] = useState(0);

  const allImages = project.images?.length ? project.images : [project.coverImage];
  const thumbnails = allImages.slice(0, 3);
  const mainImage = allImages[currentImageIdx] || project.coverImage;

  return (
    <div>
      <p
        className="uppercase mb-2"
        style={{ fontSize: "0.7rem", letterSpacing: "0.12em", color: "#aaa", fontWeight: 600 }}
      >
        Visual Gallery
      </p>

      <div className="relative overflow-hidden" style={{ aspectRatio: "16/9", borderRadius: 8 }}>
        <Image
          src={mainImage}
          alt={project.title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 63vw"
          className="object-cover"
        />
        <div className="absolute flex gap-2" style={{ top: 12, right: 12 }}>
          <ProjectWishlistButton project={project} />
        </div>
      </div>

      {thumbnails.length > 1 && (
        <div className="flex mt-2" style={{ gap: 8 }}>
          {thumbnails.map((src, i) => (
            <button
              key={i}
              onClick={() => setCurrentImageIdx(i)}
              style={{
                position: "relative",
                width: 90,
                height: 67,
                flexShrink: 0,
                borderRadius: 6,
                overflow: "hidden",
                padding: 0,
                border: currentImageIdx === i ? "2px solid #c9a96e" : "2px solid transparent",
                opacity: currentImageIdx === i ? 1 : 0.65,
                cursor: "pointer",
                transition: "border-color 0.2s, opacity 0.2s",
                background: "none",
              }}
            >
              <Image
                src={src}
                alt={`View ${i + 1}`}
                fill
                sizes="90px"
                className="object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
