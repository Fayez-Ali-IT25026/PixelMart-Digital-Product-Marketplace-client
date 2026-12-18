"use client"

import { useEffect, useState } from "react"

import { Loader2, Package } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchAdminReview } from "@/lib/api/admin-reviews"
import type { ApiAdminReviewDetails } from "@/lib/api/client"
import { formatDate } from "@/lib/utils"

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-ink">{value}</dd>
    </div>
  )
}

type ReviewDetailsDialogProps = {
  reviewId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReviewDetailsDialog({
  reviewId,
  open,
  onOpenChange,
}: ReviewDetailsDialogProps) {
  const [review, setReview] = useState<ApiAdminReviewDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !reviewId) return
    const id = reviewId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setReview(null)
      try {
        const data = await fetchAdminReview(id)
        if (!cancelled) setReview(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load this review")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [open, reviewId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Review details</DialogTitle>
          <DialogDescription>
            Full review content and moderation record.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading review…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : review ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-ink">{review.reviewerName}</span>
              {review.removed ? (
                <Badge variant="outline" className="rounded-full border-destructive/25 bg-destructive/10 text-destructive">
                  Removed
                </Badge>
              ) : (
                <Badge variant="outline" className="rounded-full border-emerald-500/25 bg-emerald-500/10 text-emerald-700">
                  Visible
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
              <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                {review.productImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                  <img src={review.productImage} alt="" className="size-full object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted-foreground">
                    <Package className="size-4" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{review.productName}</p>
                <p className="text-xs text-muted-foreground">
                  {review.productCategory ?? "No category"} ·{" "}
                  {review.productAvailable ? "available" : "unavailable"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StarRating rating={review.rating} size="md" />
              <span className="text-sm font-medium text-ink">{review.rating} / 5</span>
            </div>

            <div>
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Comment
              </h3>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {review.comment}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Submitted" value={formatDate(review.createdAt)} />
              <Detail label="Last updated" value={formatDate(review.updatedAt)} />
            </dl>

            {review.removed ? (
              <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                <h3 className="text-[10px] font-semibold tracking-[0.14em] text-destructive uppercase">
                  Moderation record
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-destructive">
                  {review.removalReason ?? "No reason recorded"}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Removed {formatDate(review.removedAt)}
                  {review.removedByName ? ` by ${review.removedByName}` : ""}. The
                  record is kept for auditing.
                </p>
              </div>
            ) : null}

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Removing a review only hides it from the marketplace and updates the
              product rating - the product and order records are untouched.
            </p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
