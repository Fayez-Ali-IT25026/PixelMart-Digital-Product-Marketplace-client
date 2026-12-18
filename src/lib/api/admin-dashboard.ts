import { authFetch } from "@/lib/api/client"
import type { ApiAdminOverview } from "@/lib/admin/types"

/** GET /admin/dashboard/overview - platform-wide real aggregates. */
export async function fetchAdminOverview() {
  const response = await authFetch("/admin/dashboard/overview")
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminOverview; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load the admin overview")
  }

  return body.data
}
