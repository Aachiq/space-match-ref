"use client";

import { useState, useEffect, useCallback } from "react";
import { Star } from "lucide-react";
import ProjectReviewsModal from "./ProjectReviewsModal";
import { fetchProjectReviews } from "@/services/projectReview.service";

interface ProjectReviewsSectionProps {
  projectId: string;
  projectName: string;
}

export default function ProjectReviewsSection({
  projectId,
  projectName,
}: ProjectReviewsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(() => {
    setLoading(true);
    fetchProjectReviews(projectId, 1, 1)
      .then((data) => {
        setAvgRating(data.summary.avg_rating);
        setTotalReviews(data.summary.total_reviews);
      })
      .catch(() => {
        setAvgRating(0);
        setTotalReviews(0);
      })
      .finally(() => setLoading(false));
  }, [projectId]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleClose = () => {
    setIsOpen(false);
    loadSummary();
  };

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

        {loading ? (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{ width: 14, height: 14, borderRadius: 2, backgroundColor: "#f0f0f0" }}
                />
              ))}
              <div style={{ width: 28, height: 14, borderRadius: 2, backgroundColor: "#f0f0f0", marginLeft: 4 }} />
            </div>
            <div style={{ width: 60, height: 12, borderRadius: 2, backgroundColor: "#f0f0f0" }} />
          </div>
        ) : totalReviews > 0 ? (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.round(avgRating) ? "#c9a96e" : "none"}
                  stroke={i < Math.round(avgRating) ? "#c9a96e" : "#ddd"}
                  strokeWidth={1.5}
                />
              ))}
              <span
                style={{ fontSize: "0.85rem", fontWeight: 600, color: "#333", marginLeft: 2 }}
              >
                {avgRating.toFixed(1)}
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "#888" }}>
              {totalReviews} review{totalReviews !== 1 ? "s" : ""}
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
        onClose={handleClose}
        projectId={projectId}
        projectName={projectName}
      />
    </>
  );
}
