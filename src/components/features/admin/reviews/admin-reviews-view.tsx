"use client"

import { useEffect, useState } from "react"

import { MessageSquare, Search, ShieldAlert, X } from "lucide-react"

import { RemoveReviewDialog } from "@/components/features/admin/reviews/remove-review-dialog"
import { ReviewDetailsDialog } from "@/components/features/admin/reviews/review-details-dialog"
import { StarRating } from "@/components/shared/star-rating"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { fetchAdminReviews } from "@/lib/api/admin-reviews"
import type { ApiAdminReview, PaginationMeta } from "@/lib/api/client"
import { formatDate } from "@/lib/utils"

const PAGE_LIMIT = 10

type StatusFilter = "all" | "visible" | "removed"

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<ApiAdminReview[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [removeTarget, setRemoveTarget] = useState<ApiAdminReview | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchAdminReviews({
          search: debouncedSearch,
          status,
          page,
          limit: PAGE_LIMIT,
        })
        if (cancelled) return

        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }
        setReviews(result.reviews)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load reviews."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedSearch, status, page, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Reviews
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Moderate customer reviews. Removed reviews are hidden publicly but kept
          for auditing.
        </p>
      </div>

      {error ? (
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
      ) : null}

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by reviewer or product name…"
            aria-label="Search reviews"
            className="h-10 rounded-xl pr-10 pl-10"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setPage(1)
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <NativeSelect
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter)
            setPage(1)
          }}
          aria-label="Filter by moderation status"
          className="w-full sm:w-44 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All reviews</NativeSelectOption>
          <NativeSelectOption value="visible">Visible</NativeSelectOption>
          <NativeSelectOption value="removed">Removed</NativeSelectOption>
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <MessageSquare className="size-6" />
          No reviews found
          {search.trim() || status !== "all" ? " - try adjusting your filters." : "."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reviewer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Review date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{review.reviewerName}</span>
                      {review.removed ? (
                        <Badge
                          variant="outline"
                          className="rounded-full border-destructive/25 bg-destructive/10 text-[10px] text-destructive"
                        >
                          Removed
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="block max-w-40 truncate">{review.productName}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <StarRating rating={review.rating} />
                      <span className="text-xs text-muted-foreground">{review.rating}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p
                      className="line-clamp-2 max-w-64 text-sm text-muted-foreground"
                      title={review.comment}
                    >
                      {review.comment}
                    </p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                        onClick={() => setDetailsId(review.id)}
                      >
                        View Details
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="rounded-full"
                        disabled={review.removed}
                        title={review.removed ? "This review was already removed" : undefined}
                        onClick={() => setRemoveTarget(review)}
                      >
                        Remove Review
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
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
        </>
      )}

      <ReviewDetailsDialog
        reviewId={detailsId}
        open={detailsId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsId(null)
        }}
      />

      <RemoveReviewDialog
        review={removeTarget}
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
        onRemoved={refresh}
      />
    </div>
  )
}
