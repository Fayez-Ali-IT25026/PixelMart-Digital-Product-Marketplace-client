import { SellerReviewsView } from "@/components/features/seller/dashboard/seller-reviews-view"

// The dashboard layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function SellerReviewsPage() {
  return <SellerReviewsView />
}
