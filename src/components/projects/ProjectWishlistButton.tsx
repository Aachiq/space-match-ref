"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";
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
  const { isAuthenticated } = useAuth();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const inWishlist = isInWishlist(project.id, "project");

  const waitForAccessToken = async (
    attempts = 20,
    intervalMs = 100
  ): Promise<boolean> => {
    if (typeof window === "undefined") return false;
    for (let i = 0; i < attempts; i++) {
      if (localStorage.getItem("access_token")) return true;
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
    return Boolean(localStorage.getItem("access_token"));
  };

  const buildItem = () => ({
    type: "project" as const,
    projectId: project.id,
    name: project.title,
    designer: project.supplier?.name || "",
    price: project.budgetMin ?? 0,
    image: project.coverImage || null,
    category: project.category,
    inStock: true,
  });

  const saveProject = async (skipAuthCheck = false) => {
    const result = await addToWishlist(buildItem(), skipAuthCheck);

    if (result.success) {
      trackEvent("project_added_to_wishlist", {
        project_id: project.id,
        project_name: project.title,
      });
      // Refresh to pick up the saved item with its backend-assigned fields
      await refreshWishlist();
    } else if (result.requiresAuth) {
      setShowAuthModal(true);
    } else {
      console.error("Failed to save project to wishlist:", result.error);
    }
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAnimating) return;

    // Not logged in — open the auth modal and let it add after sign-in.
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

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
        await saveProject();
      }
    } catch (err) {
      console.error("Error toggling project wishlist:", err);
    } finally {
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleAuthSuccess = async () => {
    setShowAuthModal(false);
    // Lock immediately so a manual click during the readiness wait can't
    // trigger a second (duplicate) save.
    setIsAnimating(true);
    try {
      // Wait deterministically for the access token to be persisted rather
      // than relying on a fixed delay.
      const tokenReady = await waitForAccessToken();
      if (!tokenReady) {
        console.error("Auth succeeded but no access token was found; skipping save");
        return;
      }
      // If a concurrent path already added it, don't save again.
      if (isInWishlist(project.id, "project")) return;
      await saveProject(true);
    } catch (err) {
      console.error("Error adding project to wishlist after auth:", err);
    } finally {
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleAuthClose = () => {
    setShowAuthModal(false);
  };

  return (
    <>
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

      {showAuthModal && (
        <WishlistAuthModal
          isOpen={showAuthModal}
          onClose={handleAuthClose}
          onSuccess={handleAuthSuccess}
          itemName={project.title}
          variant="wishlist"
        />
      )}
    </>
  );
}
