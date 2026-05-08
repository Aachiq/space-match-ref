"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useWishlist } from "@/contexts/WishlistContext";
import type { ProjectSummary } from "@/types/spacematch";
import { trackEvent } from "@/lib/analytics";

interface ProjectWishlistButtonProps {
  project: ProjectSummary;
  className?: string;
}

export default function ProjectWishlistButton({
  project,
  className = "",
}: ProjectWishlistButtonProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist, wishlist, refreshWishlist } =
    useWishlist();
  const [isAnimating, setIsAnimating] = useState(false);

  const inWishlist = isInWishlist(project.id, "project");

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAnimating) return;
    setIsAnimating(true);

    try {
      if (inWishlist) {
        const existing = wishlist.items.find(
          (item) =>
            (item.projectId === project.id || item.project_id === project.id) &&
            item.type === "project"
        );
        if (existing) {
          await removeFromWishlist(existing.id);
          trackEvent("project_removed_from_wishlist", {
            project_id: project.id,
            project_name: project.title,
          });
        }
      } else {
        const result = await addToWishlist({
          type: "project",
          projectId: project.id,
          name: project.title,
          designer: project.supplier?.name || "",
          price: project.budgetMin ?? 0,
          image: project.coverImage || null,
          category: project.category,
          inStock: true,
        });

        if (result.success) {
          trackEvent("project_added_to_wishlist", {
            project_id: project.id,
            project_name: project.title,
          });
          // Refresh to pick up the saved item with its backend-assigned fields
          await refreshWishlist();
        } else if (result.requiresAuth) {
          // Not logged in — nothing to show, auth guard handles redirect
          console.warn("Must be signed in to save projects to wishlist");
        } else {
          console.error("Failed to save project to wishlist:", result.error);
        }
      }
    } catch (err) {
      console.error("Error toggling project wishlist:", err);
    } finally {
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleClick}
      disabled={isAnimating}
      aria-label={inWishlist ? "Remove from wishlist" : "Save to wishlist"}
      className={`w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm border border-white/60 flex items-center justify-center shadow-md transition-all duration-200 disabled:opacity-50 ${className}`}
    >
      {isAnimating ? (
        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
      ) : (
        <Heart
          size={16}
          className="transition-colors duration-200"
          style={{
            color: inWishlist ? "#e53e3e" : "#555",
            fill: inWishlist ? "#e53e3e" : "none",
          }}
        />
      )}
    </motion.button>
  );
}
