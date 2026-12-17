import { AdminProductsView } from "@/components/features/admin/products/admin-products-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminProductsPage() {
  return <AdminProductsView />
}
