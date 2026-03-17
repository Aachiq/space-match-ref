"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star } from "lucide-react";

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  averageRating: number;
  totalReviews: number;
}

function StarRating({
  rating,
  max = 5,
  interactive = false,
  onRate,
  size = 16,
}: {
  rating: number;
  max?: number;
  interactive?: boolean;
  onRate?: (r: number) => void;
  size?: number;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || rating;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < active;
        return (
          <button
            key={i}
            type={interactive ? "button" : undefined}
            disabled={!interactive}
            onClick={() => interactive && onRate?.(i + 1)}
            onMouseEnter={() => interactive && setHovered(i + 1)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={interactive ? "cursor-pointer" : "cursor-default pointer-events-none"}
            aria-label={interactive ? `Rate ${i + 1} star${i !== 0 ? "s" : ""}` : undefined}
          >
            <Star
              size={size}
              className={filled ? "text-[#d6ac60] fill-[#d6ac60]" : "text-gray-200 fill-gray-200"}
            />
          </button>
        );
      })}
    </div>
  );
}

export default function ReviewsModal({
  isOpen,
  onClose,
  productId,
  productName,
  averageRating,
  totalReviews,
}: ReviewsModalProps) {
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const [form, setForm] = useState({ name: "", comment: "", rating: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFetchError(false);
    setLoading(true);
    fetch(`${BACKEND_URL}/api/products/${productId}/reviews`)
      .then((res) => {
        if (res.status === 404) return { reviews: [] };
        if (!res.ok) throw new Error("failed");
        return res.json();
      })
      .then((data) => {
        setReviews(Array.isArray(data) ? data : data.reviews ?? []);
      })
      .catch(() => setFetchError(true))
      .finally(() => setLoading(false));
  }, [isOpen, productId, BACKEND_URL]);

  const handleClose = () => {
    setSubmitted(false);
    setSubmitError("");
    setForm({ name: "", comment: "", rating: 0 });
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.rating === 0) {
      setSubmitError("Please select a star rating.");
      return;
    }
    if (!form.name.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }
    if (!form.comment.trim()) {
      setSubmitError("Please write a review.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: form.rating,
          name: form.name.trim(),
          comment: form.comment.trim(),
        }),
      });
      if (!res.ok) throw new Error("failed");
      const newReview: Review = await res.json();
      setReviews((prev) => [newReview, ...prev]);
      setSubmitted(true);
      setForm({ name: "", comment: "", rating: 0 });
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-AE", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="reviews-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Panel */}
          <motion.div
            key="reviews-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-white z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#d6ac60] mb-1">
                  Customer Reviews
                </p>
                <h2 className="font-hatton text-xl text-gray-900 leading-tight">
                  {productName}
                </h2>
                {totalReviews > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <StarRating rating={Math.round(averageRating)} size={14} />
                    <span className="text-xs text-gray-500">
                      {averageRating.toFixed(1)} · {totalReviews} review{totalReviews !== 1 ? "s" : ""}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={handleClose}
                className="ml-4 mt-1 text-gray-400 hover:text-gray-900 transition-colors"
                aria-label="Close reviews"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto">
              {/* Review list */}
              <div className="px-6 py-6 border-b border-gray-100">
                <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-500 mb-4">
                  All Reviews
                </h3>

                {loading && (
                  <div className="flex justify-center py-10">
                    <div className="w-5 h-5 border-2 border-gray-200 border-t-[#d6ac60] rounded-full animate-spin" />
                  </div>
                )}

                {!loading && (fetchError || reviews.length === 0) && (
                  <p className="text-sm text-gray-400 py-6 text-center">
                    {fetchError
                      ? "Could not load reviews. Please try again later."
                      : "No reviews yet — be the first to share your experience."}
                  </p>
                )}

                {!loading && !fetchError && reviews.length > 0 && (
                  <div className="divide-y divide-gray-100 space-y-0">
                    {reviews.map((r) => (
                      <div key={r.id} className="py-4 first:pt-0">
                        <div className="flex items-start justify-between gap-3 mb-1.5">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{r.name}</p>
                            {r.created_at && (
                              <p className="text-[11px] text-gray-400 mt-0.5">
                                {formatDate(r.created_at)}
                              </p>
                            )}
                          </div>
                          <StarRating rating={r.rating} size={13} />
                        </div>
                        <p className="text-[13px] text-gray-600 leading-relaxed">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit form */}
              <div className="px-6 py-6">
                <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-500 mb-4">
                  Write a Review
                </h3>

                {submitted ? (
                  <div className="bg-green-50 border border-green-100 px-4 py-4 text-sm text-green-700">
                    Thank you! Your review has been submitted.
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Star picker */}
                    <div>
                      <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-2">
                        Your Rating
                      </label>
                      <StarRating
                        rating={form.rating}
                        interactive
                        onRate={(r) => setForm((f) => ({ ...f, rating: r }))}
                        size={22}
                      />
                    </div>

                    {/* Name */}
                    <div>
                      <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. Sarah M."
                        className="w-full border border-gray-200 px-3 py-2.5 text-sm text-gray-800 rounded-none focus:outline-none focus:border-gray-900 transition-colors"
                      />
                    </div>

                    {/* Comment */}
                    <div>
                      <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-1.5">
                        Your Review
                      </label>
                      <textarea
                        value={form.comment}
                        onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                        placeholder="What did you love about this product?"
                        rows={4}
                        className="w-full border border-gray-200 px-3 py-2.5 text-sm text-gray-800 rounded-none focus:outline-none focus:border-gray-900 transition-colors resize-none"
                      />
                    </div>

                    {submitError && (
                      <p className="text-xs text-red-500">{submitError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-black text-white text-xs tracking-widest uppercase py-3.5 hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? "Submitting…" : "Submit Review"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
