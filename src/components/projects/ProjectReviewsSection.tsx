"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import ProjectReviewsModal from "./ProjectReviewsModal";

interface ProjectReviewsSectionProps {
  projectId: string;
  projectName: string;
  rating?: number;
  reviewCount?: number;
}

export default function ProjectReviewsSection({
  projectId,
  projectName,
  rating = 0,
  reviewCount = 0,
}: ProjectReviewsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        style={{
          backgroundColor: "white",
          border: "1px solid #e8e8e8",
          borderRadius: 12,
          padding: 20,
          marginTop: 16,
        }}
      >
        <p
          style={{
            fontSize: "0.7rem",
            color: "#aaa",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            fontWeight: 600,
            marginBottom: 12,
          }}
        >
          Reviews
        </p>

        {reviewCount > 0 ? (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.round(rating) ? "#c9a96e" : "none"}
                  stroke={i < Math.round(rating) ? "#c9a96e" : "#ddd"}
                  strokeWidth={1.5}
                />
              ))}
              <span
                style={{ fontSize: "0.85rem", fontWeight: 600, color: "#333", marginLeft: 2 }}
              >
                {rating.toFixed(1)}
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "#888" }}>
              {reviewCount} review{reviewCount !== 1 ? "s" : ""}
            </p>
          </div>
        ) : (
          <p style={{ fontSize: "0.8rem", color: "#aaa", marginBottom: 14 }}>
            No reviews yet — be the first.
          </p>
        )}

        <button
          onClick={() => setIsOpen(true)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: "0.72rem",
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#333",
            background: "none",
            border: "none",
            borderBottom: "1px solid #ccc",
            paddingBottom: 2,
            cursor: "pointer",
            transition: "color 0.2s, border-color 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "#c9a96e";
            (e.currentTarget as HTMLButtonElement).style.borderBottomColor = "#c9a96e";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "#333";
            (e.currentTarget as HTMLButtonElement).style.borderBottomColor = "#ccc";
          }}
        >
          See all reviews &amp; write a review
        </button>
      </div>

      <ProjectReviewsModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        projectId={projectId}
        projectName={projectName}
      />
    </>
  );
}
