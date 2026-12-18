import { authFetch, type ApiSellerOverview } from "@/lib/api/client"

/** GET /seller/dashboard/overview - real aggregates for the signed-in seller. */
export async function fetchSellerOverview() {
  const response = await authFetch("/seller/dashboard/overview")
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiSellerOverview; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your dashboard")
  }

  return body.data
}
