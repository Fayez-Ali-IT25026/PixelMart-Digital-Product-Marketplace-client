import {
  authFetch,
  type ApiAdminReview,
  type ApiAdminReviewDetails,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminReviewFilters = {
  search?: string
  status?: "visible" | "removed" | "all"
  page?: number
  limit?: number
}

/** GET /admin/reviews - all reviews, including moderation records. */
export async function fetchAdminReviews(filters: AdminReviewFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/reviews?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminReview[]; meta?: PaginationMeta; message?: string }
    | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load reviews")
  }

  return { reviews: body.data, meta: body.meta }
}

/** GET /admin/reviews/:id */
export async function fetchAdminReview(reviewId: string) {
  const response = await authFetch(`/admin/reviews/${reviewId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminReviewDetails; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this review")
  }

  return body.data
}

/** PATCH /admin/reviews/:id/remove - soft removal with a required reason. */
export async function removeAdminReview(reviewId: string, reason: string) {
  const response = await authFetch(`/admin/reviews/${reviewId}/remove`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ reason }),
  })
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminReviewDetails; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't remove this review")
  }

  return body.data
}
