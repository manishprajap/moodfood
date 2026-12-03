"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clock3, RefreshCw, Star, Trash2, X } from "lucide-react";
import type { ProductReviewRecord } from "../types";
import { requestJson } from "../utils";

type ReviewsSectionProps = {
  setError: (message: string) => void;
};

type ReviewFilter = "all" | ProductReviewRecord["status"];

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function ReviewsSection({ setError }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<ProductReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>("pending");

  const fetchReviews = useCallback(
    () => requestJson<{ reviews: ProductReviewRecord[] }>("/api/admin/reviews"),
    [],
  );

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchReviews();
      setReviews(result.reviews);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Product reviews could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [fetchReviews, setError]);

  useEffect(() => {
    let active = true;
    fetchReviews()
      .then((result) => {
        if (active) setReviews(result.reviews);
      })
      .catch((error: unknown) => {
        if (active) setError(error instanceof Error ? error.message : "Product reviews could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchReviews, setError]);

  const filteredReviews = useMemo(
    () => reviews.filter((review) => filter === "all" || review.status === filter),
    [filter, reviews],
  );
  const pendingCount = reviews.filter((review) => review.status === "pending").length;

  async function moderateReview(review: ProductReviewRecord, status: "approved" | "rejected") {
    setWorkingId(review.id);
    setError("");
    try {
      await requestJson(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setReviews((current) => current.map((item) => item.id === review.id ? { ...item, status } : item));
    } catch (error) {
      setError(error instanceof Error ? error.message : "The review status could not be updated.");
    } finally {
      setWorkingId(null);
    }
  }

  async function deleteReview(review: ProductReviewRecord) {
    if (!window.confirm(`Delete the review for ${review.productName} by ${review.reviewerName}?`)) return;
    setWorkingId(review.id);
    setError("");
    try {
      await requestJson(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      setReviews((current) => current.filter((item) => item.id !== review.id));
    } catch (error) {
      setError(error instanceof Error ? error.message : "The review could not be deleted.");
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#b0714f]">Customer feedback</p>
          <h2 className="serif mt-2 text-3xl sm:text-4xl">Ratings &amp; reviews.</h2>
          <p className="mt-2 text-xs text-[#8b887e]">{pendingCount} pending approval</p>
        </div>
        <button
          type="button"
          onClick={() => void loadReviews()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#e5e0d6] bg-white px-3 py-2 text-[10px] font-bold text-[#69665c] disabled:opacity-60"
        >
          <RefreshCw size={13} /> {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["pending", "all", "approved", "rejected"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-2 text-xs font-bold capitalize transition ${filter === value ? "border-[#c94b18] bg-[#c94b18] text-white" : "border-[#e5e0d6] bg-white text-[#69665c] hover:border-[#c94b18]"}`}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {filteredReviews.map((review) => (
          <article key={review.id} className="rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#333229]">{review.productName}</p>
                <p className="mt-1 text-xs text-[#77756c]">By {review.reviewerName} · {formatDate(review.createdAt)}</p>
                <div className="mt-2 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} size={14} fill={index < review.rating ? "currentColor" : "none"} className={index < review.rating ? "text-[#d6a52c]" : "text-[#d8d1c5]"} />
                  ))}
                  <span className="ml-1 text-xs font-bold text-[#69665c]">{review.rating}/5</span>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize ${review.status === "approved" ? "bg-[#eef2e7] text-[#61764a]" : review.status === "rejected" ? "bg-[#fbefeb] text-[#a44d36]" : "bg-[#f3edda] text-[#9c8247]"}`}>
                {review.status}
              </span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#514f47]">{review.comment}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {review.status !== "approved" && (
                <button
                  type="button"
                  disabled={workingId === review.id}
                  onClick={() => void moderateReview(review, "approved")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#61764a] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Check size={14} /> Approve
                </button>
              )}
              {review.status !== "rejected" && (
                <button
                  type="button"
                  disabled={workingId === review.id}
                  onClick={() => void moderateReview(review, "rejected")}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#e4c4bb] bg-white px-3 py-2 text-xs font-bold text-[#a44d36] disabled:opacity-50"
                >
                  <X size={14} /> Reject
                </button>
              )}
              <button
                type="button"
                disabled={workingId === review.id}
                onClick={() => void deleteReview(review)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#e5e0d6] bg-white px-3 py-2 text-xs font-bold text-[#77756c] disabled:opacity-50"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </article>
        ))}
        {filteredReviews.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e5e0d6] bg-white px-5 py-14 text-center text-xs text-[#8b887e]">
            {loading ? "Loading reviews…" : filter === "pending" ? "No reviews waiting for approval." : "No reviews in this view."}
          </div>
        )}
      </div>

      {!loading && reviews.length > 0 && (
        <p className="mt-4 inline-flex items-center gap-2 text-[10px] text-[#8b887e]">
          <Clock3 size={12} /> Approved reviews are displayed on the storefront.
        </p>
      )}
    </section>
  );
}
