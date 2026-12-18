import { authFetch, type ApiBuyerOverview } from "@/lib/api/client"

/** GET /buyer/dashboard/overview - statistics and recent activity. */
export async function fetchBuyerOverview() {
  const response = await authFetch("/buyer/dashboard/overview")
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiBuyerOverview; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your dashboard")
  }

  return body.data
}
