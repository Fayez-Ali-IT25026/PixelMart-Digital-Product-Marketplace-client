"use client"

import { useEffect, useState, type FormEvent } from "react"

import Link from "next/link"

import { BadgeCheck, Loader2, MessageSquare, Pencil, Trash2 } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type {
  ApiReview,
  ApiReviewEligibility,
  ApiReviewSummary,
  PaginationMeta,
} from "@/lib/api/client"
import {
  createReview,
  deleteReview,
  fetchProductReviews,
  fetchReviewEligibility,
  updateReview,
} from "@/lib/api/reviews"
import { authClient } from "@/lib/auth/auth-client"
import { cn, formatDate, getInitials } from "@/lib/utils"

const ratingOptions = [5, 4, 3, 2, 1]

/** Public review list plus the signed-in user's review actions. */
export function ProductReviews({ productId }: { productId: string }) {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const [reviews, setReviews] = useState<ApiReview[]>([])
  const [summary, setSummary] = useState<ApiReviewSummary>({ average: 0, count: 0 })
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [eligibility, setEligibility] = useState<ApiReviewEligibility | null>(null)
  const [eligibilityLoading, setEligibilityLoading] = useState(false)

  const [rating, setRating] = useState("5")
  const [text, setText] = useState("")
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchProductReviews(productId, page, 10)
        if (cancelled) return
        setReviews(result.reviews)
        setSummary(result.summary)
        setMeta(result.meta)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load reviews")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [productId, page, refreshKey])

  useEffect(() => {
    if (isPending || !userId) return

    let cancelled = false

    async function load() {
      setEligibilityLoading(true)
      try {
        const data = await fetchReviewEligibility(productId)
        if (!cancelled) setEligibility(data)
      } catch {
        if (!cancelled) setEligibility(null)
      } finally {
        if (!cancelled) setEligibilityLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [isPending, userId, productId, refreshKey])

  const myReview = eligibility?.myReview ?? null

  function startEditing() {
    if (!myReview) return
    setRating(String(myReview.rating))
    setText(myReview.text)
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setRating("5")
    setText("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = text.trim()
    if (trimmed.length < 3) {
      toast.add({
        title: "Review is too short",
        description: "Write at least a few words.",
        type: "error",
      })
      return
    }

    setSaving(true)
    try {
      if (editing && myReview) {
        await updateReview(myReview.id, { rating: Number(rating), text: trimmed })
        toast.add({ title: "Review updated", type: "success" })
      } else {
        await createReview({ productId, rating: Number(rating), text: trimmed })
        toast.add({ title: "Review published", type: "success" })
      }
      cancelEditing()
      setRefreshKey((key) => key + 1)
    } catch (err) {
      toast.add({
        title: "Couldn't save your review",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!myReview || deleting) return

    setDeleting(true)
    try {
      await deleteReview(myReview.id)
      toast.add({ title: "Review deleted", type: "success" })
      setConfirmDelete(false)
      setRefreshKey((key) => key + 1)
    } catch (err) {
      toast.add({
        title: "Couldn't delete your review",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section aria-labelledby="product-reviews" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="product-reviews"
            className="font-heading text-xl font-semibold tracking-tight text-ink"
          >
            Customer reviews
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Only verified purchasers can review this product.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <StarRating rating={summary.average} size="md" />
          {summary.count > 0 ? (
            <span>
              <span className="font-medium text-ink">{summary.average.toFixed(1)}</span> ·{" "}
              {summary.count} review{summary.count === 1 ? "" : "s"}
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              {error}
            </p>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
              <MessageSquare className="size-6 opacity-60" />
              <p className="font-medium text-ink/70">No reviews yet</p>
              <p className="max-w-sm text-xs leading-relaxed">
                Reviews from verified buyers will appear here.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {reviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-2xl border border-border/70 bg-card p-4"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                        {getInitials(review.reviewerName)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">
                          {review.reviewerName}
                        </span>
                        {review.verifiedPurchase ? (
                          <Badge
                            variant="outline"
                            className="rounded-full border-emerald-500/25 bg-emerald-500/10 text-[10px] text-emerald-700"
                          >
                            <BadgeCheck />
                            Verified purchase
                          </Badge>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <StarRating rating={review.rating} />
                        <span>{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {review.text}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {meta && meta.totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {meta.page} of {meta.totalPages}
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
        </div>

        <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5">
          {isPending || eligibilityLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : !userId ? (
            <>
              <p className="text-sm font-medium text-ink">Bought this product?</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Sign in to check your purchase and write a review.
              </p>
              <Link
                href={`/signin?redirect=${encodeURIComponent(`/products/${productId}`)}`}
                className={cn(
                  buttonVariants({ size: "sm", className: "mt-3 w-full rounded-full" })
                )}
              >
                Sign in
              </Link>
            </>
          ) : editing || eligibility?.canReview ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <h3 className="text-sm font-medium text-ink">
                {editing ? "Edit your review" : "Write a review"}
              </h3>

              <div>
                <Label htmlFor="review-rating">Rating</Label>
                <NativeSelect
                  id="review-rating"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                  className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
                >
                  {ratingOptions.map((value) => (
                    <NativeSelectOption key={value} value={String(value)}>
                      {value} star{value === 1 ? "" : "s"}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div>
                <Label htmlFor="review-text">Your review</Label>
                <Textarea
                  id="review-text"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="What did you like or dislike?"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div className="flex gap-2">
                {editing ? (
                  <Button type="button" variant="outline" onClick={cancelEditing}>
                    Cancel
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  className="flex-1 rounded-full"
                  disabled={saving || text.trim().length < 3}
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                  {saving ? "Saving…" : editing ? "Save review" : "Publish review"}
                </Button>
              </div>
            </form>
          ) : myReview ? (
            <>
              <p className="text-sm font-medium text-ink">Your review</p>
              <div className="mt-1.5 flex items-center gap-2">
                <StarRating rating={myReview.rating} />
                <span className="text-xs text-muted-foreground">
                  {formatDate(myReview.createdAt)}
                </span>
              </div>
              <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-muted-foreground">
                {myReview.text}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="rounded-full" onClick={startEditing}>
                  <Pencil className="size-3.5" />
                  Edit
                </Button>

                {confirmDelete ? (
                  <>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="rounded-full"
                      onClick={() => void handleDelete()}
                      disabled={deleting}
                    >
                      {deleting ? <Loader2 className="size-3.5 animate-spin" /> : null}
                      Confirm delete
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full text-destructive hover:text-destructive"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-ink">Reviews are verified</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {eligibility?.reason ??
                  "You can't review this product right now."}
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}
