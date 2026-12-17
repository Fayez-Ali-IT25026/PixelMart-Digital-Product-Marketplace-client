import { MyReviewsView } from "@/components/features/buyer/reviews/my-reviews-view"

// The dashboard layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function BuyerReviewsPage() {
  return <MyReviewsView />
}
