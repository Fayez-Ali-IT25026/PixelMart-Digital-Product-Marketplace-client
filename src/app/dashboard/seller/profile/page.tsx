import { SellerProfileView } from "@/components/features/seller/profile/seller-profile-view"

// The dashboard layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function SellerProfilePage() {
  return <SellerProfileView />
}
