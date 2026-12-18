"use client"

import { useEffect, useState } from "react"

import { MessageSquare, Package, Search, ShieldAlert, Star, X } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import type { ApiSellerReviews, PaginationMeta } from "@/lib/api/client"
import { fetchSellerReviews } from "@/lib/api/seller-dashboard"
import { formatDate, getInitials } from "@/lib/utils"

const PAGE_LIMIT = 10

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

export function SellerReviewsView() {
  const [search, setSearch] = useState("")
  const [product, setProduct] = useState("")
  const [rating, setRating] = useState("")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ApiSellerReviews | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const debouncedSearch = useDebouncedValue(search, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchSellerReviews({
          search: debouncedSearch,
          product,
          rating,
          page,
          limit: PAGE_LIMIT,
        })
        if (cancelled) return

        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }
        setData(result)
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
  }, [debouncedSearch, product, rating, page, refreshKey])

  const items = data?.items ?? []
  const summary = data?.summary
  const meta = data?.meta ?? emptyMeta
  const hasFilters = Boolean(search.trim() || product || rating)

  function clearFilters() {
    setSearch("")
    setProduct("")
    setRating("")
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Reviews
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          What customers say about your products. Reviews are read-only.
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
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <section aria-label="Review statistics" className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <Star className="size-5" />
          </span>
          <div>
            <p className="font-heading text-2xl font-semibold text-ink">
              {loading ? (
                <Skeleton className="h-7 w-14" />
              ) : summary && summary.totalReviews > 0 ? (
                summary.averageRating.toFixed(1)
              ) : (
                "—"
              )}
            </p>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Average rating
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-ink/5 text-ink">
            <MessageSquare className="size-5" />
          </span>
          <div>
            <p className="font-heading text-2xl font-semibold text-ink">
              {loading ? <Skeleton className="h-7 w-14" /> : (summary?.totalReviews ?? 0)}
            </p>
            <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Total reviews
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search by product or customer name…"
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
            value={product}
            onChange={(event) => {
              setProduct(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by product"
            className="w-full lg:w-56 [&>select]:h-10 [&>select]:rounded-xl"
          >
            <NativeSelectOption value="">All products</NativeSelectOption>
            {(data?.products ?? []).map((entry) => (
              <NativeSelectOption key={entry.id} value={entry.id}>
                {entry.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <NativeSelect
            value={rating}
            onChange={(event) => {
              setRating(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by rating"
            className="w-full lg:w-40 [&>select]:h-10 [&>select]:rounded-xl"
          >
            <NativeSelectOption value="">All ratings</NativeSelectOption>
            {[5, 4, 3, 2, 1].map((value) => (
              <NativeSelectOption key={value} value={String(value)}>
                {value} star{value === 1 ? "" : "s"}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-fit rounded-full text-muted-foreground"
              onClick={clearFilters}
            >
              Clear
            </Button>
          ) : null}
        </div>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <MessageSquare className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No reviews found</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            {hasFilters
              ? "No reviews match these filters. Try clearing them."
              : "Reviews for your products will appear here."}
          </p>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((review) => (
                <TableRow key={review.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8">
                        {review.customerImage ? (
                          <AvatarImage src={review.customerImage} alt="" />
                        ) : null}
                        <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                          {getInitials(review.customerName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{review.customerName}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {review.productImage ? (
                          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                          <img src={review.productImage} alt="" className="size-full object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <Package className="size-4" />
                          </span>
                        )}
                      </div>
                      <span className="max-w-40 truncate">{review.productName}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <StarRating rating={review.rating} />
                      <span className="text-xs text-muted-foreground">{review.rating}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <p
                      className="line-clamp-2 max-w-72 text-sm text-muted-foreground"
                      title={review.comment}
                    >
                      {review.comment}
                    </p>
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {formatDate(review.createdAt)}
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
    </div>
  )
}
