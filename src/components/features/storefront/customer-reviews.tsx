import Link from "next/link"

import { MessageSquare } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { StarRating } from "@/components/shared/star-rating"
import type { ApiHomeReview } from "@/lib/api/home"
import { formatDate } from "@/lib/utils"

export function CustomerReviews({ reviews }: { reviews: ApiHomeReview[] }) {
  return (
    <section id="reviews" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Customer reviews"
        title={
          <>
            Loved by <span className="font-display font-normal italic">buyers</span>
          </>
        }
        description="Honest feedback from real PIXELMART customers."
      />

      {reviews.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <MessageSquare className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No reviews yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Verified customer reviews will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-5"
            >
              <StarRating rating={review.rating} size="md" />
              <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{review.comment}&rdquo;
              </blockquote>
              <figcaption className="mt-4 border-t pt-3">
                <p className="text-sm font-medium text-ink">{review.reviewerName}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {review.product ? (
                    <Link
                      href={`/products/${review.product.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {review.product.name}
                    </Link>
                  ) : (
                    "Unavailable product"
                  )}{" "}
                  · {formatDate(review.createdAt)}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}
