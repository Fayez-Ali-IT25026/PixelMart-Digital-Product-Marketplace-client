import { WishlistView } from "@/components/features/buyer/wishlist/wishlist-view"

// The dashboard layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function BuyerWishlistPage() {
  return <WishlistView />
}
