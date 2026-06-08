"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Edit2, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import WishlistAuthModal from "@/components/wishlist/WishlistAuthModal";
import { DeleteProductReviewService } from "@/services/product.service";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Review {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  created_at: string;
  user_name?: string;
  is_verified_purchase?: boolean;
  product_id: string,
  user_id: string,
}

interface ReviewSummary {
  avg_rating: number;
  total_reviews: number;
  breakdown: { 1: number; 2: number; 3: number; 4: number; 5: number };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  has_more: boolean;
}

interface ReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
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

function RatingBar({ star, count, total }: { star: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-[11px] text-gray-500">
      <span className="w-3 text-right">{star}</span>
      <Star size={10} className="text-[#d6ac60] fill-[#d6ac60] flex-shrink-0" />
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#d6ac60] rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 text-right">{count}</span>
    </div>
  );
}

export default function ReviewsModal({
  isOpen,
  onClose,
  productId,
  productName,
}: ReviewsModalProps) {
  const { isAuthenticated, user } = useAuth();

  // Reviews list state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [page, setPage] = useState(1);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ rating: 0, title: "", body: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Auth popup
  const [showAuthModal, setShowAuthModal] = useState(false);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access_token");
  };

  const fetchReviews = useCallback(
    async (pageNum: number) => {
      
      setLoading(true);
      setFetchError(false);

      try {
        const res = await fetch(
          `${BACKEND_URL}/api/reviews?product_id=${productId}&page=${pageNum}&limit=5&status=published`
        );
        if (!res.ok) throw new Error("failed");
        const data = await res.json();

        const newReviews: Review[] = data.reviews ?? [];

        setReviews(newReviews);
        
        setSummary(data.summary ?? null);
        setPagination(data.pagination ?? null);
      } catch {
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    },
    [productId]
  );

  useEffect(() => {
    if (!isOpen) return;
    setPage(1);
    setReviews([]);
    setSubmitted(false);
    setShowForm(false);
    setEditingId(null);
    fetchReviews(1);
  }, [isOpen, productId]);

  const handlePageChange = (pageNum: number) => {
    setPage(pageNum);
    fetchReviews(pageNum);
  };

  const handleClose = () => {
    setSubmitted(false);
    setSubmitError("");
    setForm({ rating: 0, title: "", body: "" });
    setShowForm(false);
    setEditingId(null);
    onClose();
  };

  const handleWriteReviewClick = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    await openReviewForm(getToken());
  };

  const openReviewForm = async (token: string | null) => {
    try {
      if (token) {
        const res = await fetch(
          `${BACKEND_URL}/api/reviews/check?product_id=${productId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.existing_review) {
            const r = data.existing_review;
            setEditingId(r.id);
            setForm({ rating: r.rating, title: r.title ?? "", body: r.body ?? "" });
          } else {
            setEditingId(null);
            setForm({ rating: 0, title: "", body: "" });
          }
        }
      }
    } catch {
      setEditingId(null);
      setForm({ rating: 0, title: "", body: "" });
    }
    setSubmitted(false);
    setSubmitError("");
    setShowForm(true);
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    // Use token directly from localStorage isAuthenticated in context may not have updated yet
    const token = getToken();
    openReviewForm(token);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.rating === 0) {
      setSubmitError("Please select a star rating.");
      return;
    }
    if (!form.body.trim()) {
      setSubmitError("Please write your review.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");

    const token = getToken();
    try {
      let res: Response;
      if (editingId) {
        res = await fetch(`${BACKEND_URL}/api/reviews/${editingId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: form.rating,
            title: form.title.trim() || undefined,
            body: form.body.trim(),
          }),
        });
      } else {
        res = await fetch(`${BACKEND_URL}/api/reviews`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            product_id: productId,
            rating: form.rating,
            title: form.title.trim() || undefined,
            body: form.body.trim(),
          }),
        });

        // Already reviewed switch to edit mode
        if (res.status === 409) {
          const data = await res.json();
          if (data.existing_review_id) {
            setEditingId(data.existing_review_id);
            setSubmitError("You've already reviewed this product. Your existing review will be updated.");
            setSubmitting(false);
            return;
          }
        }
      }

      if (!res.ok) throw new Error("failed");

      setSubmitted(true);

      // Hide success message after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 3000);

      //
      setShowForm(false);
      setEditingId(null);
      setForm({ rating: 0, title: "", body: "" });
      // Refresh reviews list
      setPage(1);
      fetchReviews(1);
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const token = getToken();
    const payload = {
      token,
      reviewId
    }
    try {
      console.log("payload:, ", payload)
      // await DeleteProductReviewService(payload)
      setPage(1);
      fetchReviews(1);
    } catch (error) {
      // silently fail
      console.error(error);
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

  const avgRating = summary?.avg_rating ?? 0;
  const totalReviews = summary?.total_reviews ?? 0;

  const totalPages = pagination
  ? Math.ceil(pagination.total / pagination.limit)
  : 0;

  return (
    <>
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
                      <StarRating rating={Math.round(avgRating)} size={14} />
                      <span className="text-xs text-gray-500">
                        {avgRating.toFixed(1)} · {totalReviews} review{totalReviews !== 1 ? "s" : ""}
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
                {/* Summary breakdown */}
                {summary && totalReviews > 0 && (
                  <div className="px-6 py-5 border-b border-gray-100 bg-[#fafaf9]">
                    <div className="flex items-start gap-6">
                      <div className="text-center flex-shrink-0">
                        <p className="text-4xl font-semibold text-gray-900 leading-none">
                          {avgRating.toFixed(1)}
                        </p>
                        <StarRating rating={Math.round(avgRating)} size={13} />
                        <p className="text-[10px] text-gray-400 mt-1">{totalReviews} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {([5, 4, 3, 2, 1] as const).map((s) => (
                          <RatingBar
                            key={s}
                            star={s}
                            count={summary.breakdown[s] ?? 0}
                            total={totalReviews}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Write a review CTA */}
                {!showForm && (
                  <div className="px-6 py-4 border-b border-gray-100">
                    {submitted ? (
                      <div className="bg-green-50 border border-green-100 px-4 py-3 text-sm text-green-700">
                        Thank you! Your review has been submitted.
                      </div>
                    ) : (
                      <button
                        onClick={handleWriteReviewClick}
                        className="w-full bg-black text-white text-xs tracking-widest uppercase py-3.5 hover:bg-gray-900 transition-colors"
                      >
                        Write a Review
                      </button>
                    )}
                  </div>
                )}

                {/* Review form */}
                {showForm && (
                  <div className="px-6 py-6 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-500">
                        {editingId ? "Edit Your Review" : "Write a Review"}
                      </h3>
                      <button
                        onClick={() => { setShowForm(false); setEditingId(null); setSubmitError(""); }}
                        className="text-gray-400 hover:text-gray-700 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-2">
                          Your Rating *
                        </label>
                        <StarRating
                          rating={form.rating}
                          interactive
                          onRate={(r) => setForm((f) => ({ ...f, rating: r }))}
                          size={22}
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-1.5">
                          Review Title
                        </label>
                        <input
                          type="text"
                          value={form.title}
                          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                          placeholder="Summarise your experience"
                          className="w-full border border-gray-200 px-3 py-2.5 text-sm text-gray-800 rounded-none focus:outline-none focus:border-gray-900 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-500 uppercase tracking-widest mb-1.5">
                          Your Review *
                        </label>
                        <textarea
                          value={form.body}
                          onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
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
                        {submitting ? "Submitting…" : editingId ? "Update Review" : "Submit Review"}
                      </button>
                    </form>
                  </div>
                )}

                {/* Review list */}
                <div className="px-6 py-6">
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
                        : "No reviews yet be the first to share your experience."}
                    </p>
                  )}

                  {!loading && !fetchError && reviews.length > 0 && (
                    <div className="divide-y divide-gray-100">
                      {reviews.map((r) => (
                        <div key={r.id} className="py-4 first:pt-0">
                          <div className="flex items-start justify-between gap-3 mb-1.5">
                            <div>
                              {r.user_name && (
                                <p className="text-sm font-semibold text-gray-800">{r.user_name}</p>
                              )}
                              {r.created_at && (
                                <p className="text-[11px] text-gray-400 mt-0.5">
                                  {formatDate(r.created_at)}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <StarRating rating={r.rating} size={13} />
                              {isAuthenticated && r.user_id == user?.id && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingId(r.id);
                                      setForm({ rating: r.rating, title: r.title ?? "", body: r.body ?? "" });
                                      setSubmitted(false);
                                      setSubmitError("");
                                      setShowForm(true);
                                    }}
                                    className="p-1 text-gray-300 hover:text-gray-600 transition-colors"
                                    aria-label="Edit review"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  {/* DELETE */}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(r.id)}
                                    className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2
                                      size={13}
                                      className="pointer-events-none"
                                    />
                                    
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                          {r.title && (
                            <p className="text-sm font-medium text-gray-800 mb-1">{r.title}</p>
                          )}
                          {r.body && (
                            <p className="text-[13px] text-gray-600 leading-relaxed">{r.body}</p>
                          )}
                          {r.is_verified_purchase && (
                            <p className="text-[10px] text-green-600 mt-1.5 font-medium tracking-wide uppercase">
                              Verified Purchase
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (pagination?.total ?? 0) > 5 && (
                    <div className="flex justify-center items-center gap-2 my-8">
                      {Array.from({ length: totalPages }, (_, i) => {
                        const pageNumber = i + 1;

                        return (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange(pageNumber)}
                            className={`w-8 h-8 text-xs border transition-colors ${
                              page === pageNumber
                                ? "bg-black text-white border-black"
                                : "bg-white text-gray-700 border-gray-300 hover:border-black"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      })}
                    </div>
                  )}

                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Auth modal */}
      <WishlistAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        variant="review"
      />
    </>
  );
}
