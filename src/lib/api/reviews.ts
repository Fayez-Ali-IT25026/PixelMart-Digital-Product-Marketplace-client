import {
  API_URL,
  authFetch,
  type ApiMyReview,
  type ApiReview,
  type ApiReviewEligibility,
  type ApiReviewSummary,
  type ApiReviewableProduct,
  type PaginationMeta,
} from "@/lib/api/client"

type ReviewsResponse = {
  data?: ApiReview[]
  summary?: ApiReviewSummary
  meta?: PaginationMeta
  message?: string
}

type EligibilityResponse = {
  data?: ApiReviewEligibility
  message?: string
}

type ReviewResponse = {
  data?: ApiReview
  message?: string
}

/** Public verified review list for an approved product. */
export async function fetchProductReviews(productId: string, page = 1, limit = 10) {
  const response = await fetch(
    `${API_URL}/public/products/${productId}/reviews?page=${page}&limit=${limit}`,
    { cache: "no-store" }
  )
  const body = (await response.json().catch(() => null)) as ReviewsResponse | null

  if (!response.ok || !body?.data || !body.summary || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load reviews")
  }

  return {
    reviews: body.data,
    summary: body.summary,
    meta: body.meta,
  }
}

/** Signed-in user's review state for this product. */
export async function fetchReviewEligibility(productId: string) {
  const response = await authFetch(`/reviews/eligibility/${productId}`)
  const body = (await response.json().catch(() => null)) as EligibilityResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't check review eligibility")
  }
  return body.data
}

export async function createReview(input: {
  productId: string
  rating: number
  text: string
}) {
  const response = await authFetch("/reviews", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => null)) as ReviewResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't publish your review")
  }
  return body.data
}

export async function updateReview(
  reviewId: string,
  input: { rating?: number; text?: string }
) {
  const response = await authFetch(`/reviews/${reviewId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => null)) as ReviewResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't update your review")
  }
  return body.data
}

/** GET /reviews/mine - the signed-in buyer's own reviews. */
export async function fetchMyReviews(page = 1, limit = 10) {
  const response = await authFetch(`/reviews/mine?page=${page}&limit=${limit}`)
  const body = (await response.json().catch(() => null)) as
    | {
        data?: ApiMyReview[]
        summary?: { total: number; averageRating: number }
        meta?: PaginationMeta
        message?: string
      }
    | null

  if (!response.ok || !body?.data || !body.meta || !body.summary) {
    throw new Error(body?.message ?? "Couldn't load your reviews")
  }

  return {
    reviews: body.data,
    summary: body.summary,
    meta: body.meta,
  }
}

/** GET /reviews/eligible-products - paid purchases without a review. */
export async function fetchReviewableProducts() {
  const response = await authFetch("/reviews/eligible-products")
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiReviewableProduct[]; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load products to review")
  }
  return body.data
}

export async function deleteReview(reviewId: string) {
  const response = await authFetch(`/reviews/${reviewId}`, { method: "DELETE" })
  const body = (await response.json().catch(() => null)) as
    | { data?: { id: string }; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't delete your review")
  }
  return body.data
}
