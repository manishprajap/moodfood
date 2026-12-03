"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "./context";
import { localizeProduct } from "./i18n";
import { ProductGallery } from "./ProductGallery";

type ProductReview = {
  id: number;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

type ProductReviewSummary = {
  averageRating: number;
  reviewCount: number;
  reviews: ProductReview[];
};

export function ProductDetailsPage({ productId }: { productId: string }) {
  const {
    t, language, catalog, catalogLoading, catalogError, bag, updateBag, flyToBag,
    signedInPhone, sessionLoading, setAccountOpen,
  } = useStorefront();
  const [reviewSummary, setReviewSummary] = useState<ProductReviewSummary | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsFailed, setReviewsFailed] = useState(false);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const product = catalog.find((item) => item.id === productId);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json() as ProductReviewSummary & { error?: string };
        if (!response.ok) throw new Error(result.error ?? t.productDetails.reviewsLoadError);
        setReviewSummary(result);
        setReviewsFailed(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Could not load product reviews:", error);
        setReviewsFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setReviewsLoading(false);
      });

    return () => controller.abort();
  }, [productId, t.productDetails.reviewsLoadError]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReviewSubmitting(true);
    setReviewSubmitError("");
    setReviewSubmitted(false);
    try {
      const response = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId,
          reviewerName,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? t.productDetails.reviewSubmitError);
      setReviewerName("");
      setReviewComment("");
      setReviewRating(5);
      setReviewSubmitted(true);
    } catch (error) {
      console.error("Could not submit product review:", error);
      setReviewSubmitError(error instanceof Error ? error.message : t.productDetails.reviewSubmitError);
    } finally {
      setReviewSubmitting(false);
    }
  }

  if (!product) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12">
        <p role={catalogError && !catalogLoading ? "alert" : "status"} className="mb-5 text-center text-sm text-[#766b7d]">
          {catalogLoading ? t.menu.loading : catalogError ? t.menu.error : t.productDetails.productNotFound}
        </p>
        <div className="text-center">
          <Link href="/products" className="inline-flex items-center gap-2 font-bold text-[#712a82] underline underline-offset-4">
            <ArrowLeft size={16} /> {t.productDetails.backToProducts}
          </Link>
        </div>
      </main>
    );
  }

  const display = localizeProduct(product, language);
  const quantity = bag[product.id] ?? 0;
  const averageRating = reviewSummary?.averageRating ?? display.ratingAverage ?? 0;
  const reviewCount = reviewSummary?.reviewCount ?? display.ratingCount ?? 0;

  return (
    <main className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#766b7d]" aria-label={t.productDetails.backToProducts}>
        <Link href="/products" className="inline-flex items-center gap-2 font-semibold text-[#712a82] hover:underline">
          <ArrowLeft size={15} /> {t.productDetails.backToProducts}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{display.category}</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#35153b]">{display.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
        <div className="overflow-hidden rounded-2xl border border-[#d8c8bd] bg-white shadow-sm">
          <ProductGallery key={product.id} product={display} />
        </div>

        <section className="flex flex-col rounded-2xl border border-[#d8c8bd] bg-white p-6 shadow-sm sm:p-8" aria-labelledby="product-title">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#712a82]">
            {display.cuisine} · {display.category}
          </p>
          <h1 id="product-title" className="serif mt-3 text-3xl leading-tight text-[#2d1039] sm:text-4xl">
            {display.name}
          </h1>
          <a href="#product-reviews" className="mt-4 inline-flex w-fit items-center gap-2 text-sm text-[#7b5c21] hover:underline">
            {reviewCount > 0 ? (
              <>
                <Star size={16} fill="currentColor" />
                <span className="font-bold">{averageRating.toFixed(1)}</span>
                <span className="text-[#766b7d]">{t.productDetails.reviewCount.replace("{count}", String(reviewCount))}</span>
              </>
            ) : (
              <span className="text-[#766b7d]">{t.productDetails.noReviews}</span>
            )}
          </a>
          {display.badge && (
            <span className="mt-4 w-fit rounded-full bg-[#f6dc9a]/45 px-3 py-1 text-xs font-bold text-[#5b3b32]">
              {display.badge}
            </span>
          )}
          <p className="mt-5 text-sm leading-7 text-[#665b61]">{display.description}</p>

          <div className="my-6 border-y border-[#e9e1ef] py-5">
            <p className="text-3xl font-bold text-[#35153b]">
              {formatPrice(display.price)}
              <span className="ml-2 text-sm font-medium text-[#766b7d]">/ {display.pack}</span>
            </p>
          </div>

          <dl className="grid gap-3 text-sm text-[#51465a]">
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#35153b]">{t.productDetails.foodType}</dt>
              <dd>{display.vegetarian ? t.productDetails.vegetarian : t.productDetails.nonVegetarian}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#35153b]">{t.productDetails.storage}</dt>
              <dd>{display.frozen ? t.productDetails.keepFrozen : t.productDetails.fresh}</dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-bold text-[#35153b]">{t.productDetails.pack}</dt>
              <dd>{display.pack}</dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            <button
              type="button"
              onClick={(event) => {
                flyToBag(event.currentTarget);
                updateBag(product.id, 1);
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#712a82] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#54205c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#712a82]"
            >
              <ShoppingBag size={17} /> {t.productDetails.addToBag}
            </button>
            {quantity > 0 && (
              <div role="group" className="inline-flex min-h-12 items-center gap-4 rounded-full border border-[#d8c8bd] px-3" aria-label={`${display.name}, ${quantity} ${t.bag.items}`}>
                <button type="button" onClick={() => updateBag(product.id, -1)} aria-label={`${t.menu.removeOne} ${display.name}`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f5efeb]">
                  <Minus size={15} />
                </button>
                <span className="min-w-4 text-center font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={(event) => {
                    flyToBag(event.currentTarget);
                    updateBag(product.id, 1);
                  }}
                  aria-label={`${t.menu.addOne} ${display.name}`}
                  className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f5efeb]"
                >
                  <Plus size={15} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="mt-6 grid gap-6 rounded-2xl border border-[#d8c8bd] bg-white p-6 shadow-sm sm:p-8 md:grid-cols-2" aria-label={display.name}>
        {display.ingredients && (
          <div>
            <h2 className="font-bold text-[#35153b]">{t.productDetails.ingredients}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">{display.ingredients}</p>
          </div>
        )}
        {display.storageInstructions && (
          <div>
            <h2 className="font-bold text-[#35153b]">{t.productDetails.storageInstructions}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">{display.storageInstructions}</p>
          </div>
        )}
        {display.allergenAdvice && (
          <div>
            <h2 className="font-bold text-[#35153b]">{t.productDetails.allergenAdvice}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">{display.allergenAdvice}</p>
          </div>
        )}
        {display.nutrition ? (
          <div>
            <h2 className="font-bold text-[#35153b]">{t.productDetails.nutrition}</h2>
            <p className="mt-2 text-sm leading-7 text-[#665b61]">
              {display.nutrition.caloriesKcal} {t.productDetails.calories} · {display.nutrition.proteinGrams} {t.productDetails.protein} · {display.nutrition.carbohydratesGrams} {t.productDetails.carbohydrates} · {display.nutrition.fatGrams} {t.productDetails.fat}
            </p>
          </div>
        ) : (
          <p className="text-sm leading-7 text-[#766b7d]">{t.productDetails.nutritionNote}</p>
        )}
      </section>

      <section id="product-reviews" className="mt-6 grid gap-8 rounded-2xl border border-[#d8c8bd] bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="serif text-2xl text-[#2d1039]">{t.productDetails.reviewsHeading}</h2>
              <p className="mt-1 text-sm text-[#766b7d]">
                {reviewCount > 0
                  ? t.productDetails.reviewCount.replace("{count}", String(reviewCount))
                  : t.productDetails.noReviews}
              </p>
            </div>
            {reviewCount > 0 && (
              <p className="inline-flex items-center gap-2 text-lg font-bold text-[#7b5c21]">
                <Star size={18} fill="currentColor" /> {averageRating.toFixed(1)} / 5
              </p>
            )}
          </div>

          {reviewsLoading ? (
            <p role="status" className="mt-6 text-sm text-[#766b7d]">{t.menu.loading}</p>
          ) : reviewsFailed ? (
            <p role="alert" className="mt-6 text-sm text-[#a44d36]">{t.productDetails.reviewsLoadError}</p>
          ) : reviewSummary?.reviews.length ? (
            <div className="mt-6 divide-y divide-[#e9e1ef]">
              {reviewSummary.reviews.map((review) => (
                <article key={review.id} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#35153b]">{review.reviewerName}</p>
                    <time className="text-xs text-[#8b7f85]" dateTime={review.createdAt}>
                      {new Date(review.createdAt).toLocaleDateString(language === "hi" ? "hi-IN" : "en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </time>
                  </div>
                  <div className="mt-2 flex gap-1" aria-label={t.productDetails.ratingOption.replace("{rating}", String(review.rating))}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} size={14} fill={index < review.rating ? "currentColor" : "none"} className={index < review.rating ? "text-[#d6a52c]" : "text-[#d8d1c5]"} />
                    ))}
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#51465a]">{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#766b7d]">{t.productDetails.noReviews}</p>
          )}
        </div>

        <div className="rounded-xl bg-[#faf6ef] p-5 sm:p-6">
          <h3 className="serif text-xl text-[#35153b]">{t.productDetails.writeReview}</h3>
          {reviewSubmitted && <p role="status" className="mt-4 rounded-lg bg-[#eef2e7] px-3 py-2 text-sm text-[#526343]">{t.productDetails.reviewSubmitted}</p>}
          {reviewSubmitError && <p role="alert" className="mt-4 rounded-lg bg-[#fbefeb] px-3 py-2 text-sm text-[#a44d36]">{reviewSubmitError}</p>}

          {signedInPhone ? (
            <form onSubmit={(event) => void submitReview(event)} className="mt-5 grid gap-4">
              <label className="grid gap-1.5 text-xs font-bold text-[#51465a]">
                {t.productDetails.reviewerName}
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={reviewerName}
                  onChange={(event) => setReviewerName(event.target.value)}
                  className="rounded-lg border border-[#d8c8bd] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#712a82]"
                />
              </label>
              <fieldset>
                <legend className="text-xs font-bold text-[#51465a]">{t.productDetails.yourRating}</legend>
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 5 }, (_, index) => {
                    const rating = index + 1;
                    return (
                      <button
                        key={rating}
                        type="button"
                        aria-label={t.productDetails.ratingOption.replace("{rating}", String(rating))}
                        aria-pressed={reviewRating === rating}
                        onClick={() => setReviewRating(rating)}
                        className="rounded p-1 text-[#d6a52c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#712a82]"
                      >
                        <Star size={24} fill={rating <= reviewRating ? "currentColor" : "none"} />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="grid gap-1.5 text-xs font-bold text-[#51465a]">
                {t.productDetails.reviewText}
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  placeholder={t.productDetails.reviewPlaceholder}
                  className="resize-y rounded-lg border border-[#d8c8bd] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#712a82]"
                />
              </label>
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#712a82] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#54205c] disabled:cursor-wait disabled:opacity-60"
              >
                {reviewSubmitting ? t.productDetails.submittingReview : t.productDetails.submitReview}
              </button>
            </form>
          ) : (
            <button
              type="button"
              disabled={sessionLoading}
              onClick={() => setAccountOpen(true)}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-[#712a82] px-5 py-3 text-sm font-bold text-[#712a82] disabled:opacity-60"
            >
              {sessionLoading ? t.checkout.sessionChecking : t.productDetails.signInToReview}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
