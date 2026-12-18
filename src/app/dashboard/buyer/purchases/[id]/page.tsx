import { PurchaseDetailsView } from "@/components/features/buyer/purchases/purchase-details-view"

export const instant = false

export default async function BuyerPurchaseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <PurchaseDetailsView orderId={id} />
}
