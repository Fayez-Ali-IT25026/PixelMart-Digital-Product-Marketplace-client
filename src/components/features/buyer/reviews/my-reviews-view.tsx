"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import {
  BadgeCheck,
  MessageSquare,
  Package,
  Pencil,
  ShieldAlert,
  Star,
  Trash2,
} from "lucide-react"

import { DeleteReviewDialog } from "@/components/features/buyer/reviews/delete-review-dialog"
import {
  ReviewFormDialog,
  type ReviewFormTarget,
} from "@/components/features/buyer/reviews/review-form-dialog"
import { StarRating } from "@/components/shared/star-rating"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiMyReview, ApiReviewableProduct, PaginationMeta } from "@/lib/api/client"
import { fetchMyReviews, fetchReviewableProducts } from "@/lib/api/reviews"
import { cn, formatDate, formatPrice } from "@/lib/utils"

const PAGE_LIMIT = 10

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string | number
  icon: typeof Star
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <span className="flex size-9 items-center justify-center rounded-xl bg-ink/5 text-ink">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="font-heading text-xl font-semibold text-ink">{value}</p>
        <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {label}
        </p>
      </div>
    </div>
  )
}

export function MyReviewsView() {
  const [reviews, setReviews] = useState<ApiMyReview[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [summary, setSummary] = useState({ total: 0, averageRating: 0 })
  const [eligible, setEligible] = useState<ApiReviewableProduct[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [formTarget, setFormTarget] = useState<ReviewFormTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiMyReview | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [reviewsResult, eligibleProducts] = await Promise.all([
          fetchMyReviews(page, PAGE_LIMIT),
          fetchReviewableProducts(),
        ])
        if (cancelled) return

        // Deleting the last review on a page can leave us past the end.
        if (page > reviewsResult.meta.totalPages) {
          setPage(reviewsResult.meta.totalPages)
          return
        }

        setReviews(reviewsResult.reviews)
        setSummary(reviewsResult.summary)
        setMeta(reviewsResult.meta)
        setEligible(eligibleProducts)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load your reviews."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [page, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          My Reviews
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Reviews you wrote, and purchased products waiting for your opinion.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={refresh}
          >
            Retry
          </Button>
        </div>
      ) : (
        <>
          <section aria-label="Review statistics" className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Reviews written" value={summary.total} icon={Star} />
            <StatCard
              label="Average rating given"
              value={summary.total > 0 ? summary.averageRating : "—"}
              icon={MessageSquare}
            />
            <StatCard
              label="Awaiting your review"
              value={eligible.length}
              icon={Package}
            />
          </section>

          {eligible.length > 0 ? (
            <section aria-labelledby="ready-to-review">
              <h2
                id="ready-to-review"
                className="font-heading text-base font-semibold text-ink"
              >
                Ready to review
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Products you purchased that don&apos;t have a review yet.
              </p>

              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {eligible.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                        <img src={product.image} alt="" className="size-full object-cover" />
                      ) : (
                        <span className="flex size-full items-center justify-center text-muted-foreground">
                          <Package className="size-4" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.category} · {formatPrice(product.price)}
                      </p>
                      {product.purchasedAt ? (
                        <p className="text-[11px] text-muted-foreground">
                          Purchased {formatDate(product.purchasedAt)}
                        </p>
                      ) : null}
                    </div>

                    <Button
                      size="sm"
                      className="shrink-0 rounded-full"
                      onClick={() => setFormTarget({ mode: "create", product })}
                    >
                      Review
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="my-reviews">
            <h2 id="my-reviews" className="font-heading text-base font-semibold text-ink">
              Your reviews
            </h2>

            {reviews.length === 0 ? (
              <div className="mt-3 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
                <MessageSquare className="size-6 opacity-60" />
                <p className="font-medium text-ink/70">No reviews yet</p>
                <p className="max-w-sm text-xs leading-relaxed">
                  Reviews become available for products you purchased after
                  checkout and payment are completed.
                </p>
                <Link
                  href="/products"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm", className: "mt-2 rounded-full" })
                  )}
                >
                  Explore products
                </Link>
              </div>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                {reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-2xl border border-border/70 bg-card p-4"
                  >
                    <div className="flex gap-4">
                      <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                        {review.product?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                          <img
                            src={review.product.image}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <Package className="size-5" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {review.product ? (
                            <Link
                              href={`/products/${review.product.id}`}
                              className="truncate font-medium text-ink hover:underline"
                            >
                              {review.product.name}
                            </Link>
                          ) : (
                            <span className="font-medium text-ink">Deleted product</span>
                          )}
                          <Badge
                            variant="outline"
                            className="rounded-full border-emerald-500/25 bg-emerald-500/10 text-[10px] text-emerald-700"
                          >
                            <BadgeCheck />
                            Verified purchase
                          </Badge>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {review.product?.category ?? "Unavailable"}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <StarRating rating={review.rating} />
                          <span>Submitted {formatDate(review.createdAt)}</span>
                          {review.updatedAt && review.updatedAt !== review.createdAt ? (
                            <span>· Updated {formatDate(review.updatedAt)}</span>
                          ) : null}
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {review.text}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {review.product ? (
                            <Link
                              href={`/products/${review.product.id}`}
                              className={cn(
                                buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })
                              )}
                            >
                              View product
                            </Link>
                          ) : null}
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                            onClick={() => setFormTarget({ mode: "edit", review })}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-full text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(review)}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {meta.totalPages > 1 ? (
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  Page {meta.page} of {meta.totalPages} · {meta.total} review
                  {meta.total === 1 ? "" : "s"}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    disabled={page >= meta.totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(meta.totalPages, current + 1))
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </section>
        </>
      )}

      <ReviewFormDialog
        target={formTarget}
        open={formTarget !== null}
        onOpenChange={(open) => {
          if (!open) setFormTarget(null)
        }}
        onSaved={refresh}
      />

      <DeleteReviewDialog
        review={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onDeleted={refresh}
      />
    </div>
  )
}
