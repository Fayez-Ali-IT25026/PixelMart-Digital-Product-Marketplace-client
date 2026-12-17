import { MessageSquare } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"

type ProductReviewsProps = {
  ratingAverage: number
  ratingCount: number
}

/**
 * Review summary. The reviews module doesn't exist yet, so there is no list to
 * fetch - only the aggregate on the product document is shown.
 */
export function ProductReviews({ ratingAverage, ratingCount }: ProductReviewsProps) {
  return (
    <section aria-labelledby="product-reviews" className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="product-reviews"
          className="font-heading text-xl font-semibold tracking-tight text-ink"
        >
          Customer reviews
        </h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <StarRating rating={ratingAverage} size="md" />
          {ratingCount > 0 ? (
            <span>
              {ratingAverage.toFixed(1)} · {ratingCount} verified review
              {ratingCount === 1 ? "" : "s"}
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
      </div>

      {ratingCount === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
          <MessageSquare className="size-6 opacity-60" />
          <p className="font-medium text-ink/70">No reviews yet</p>
          <p className="max-w-sm text-xs leading-relaxed">
            Verified customer reviews will appear here once the reviews feature
            is available.
          </p>
        </div>
      ) : null}
    </section>
  )
}
