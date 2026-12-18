import { SellerSalesView } from "@/components/features/seller/dashboard/seller-sales-view"

// The dashboard layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function SellerEarningsPage() {
  return <SellerSalesView mode="earnings" />
}
