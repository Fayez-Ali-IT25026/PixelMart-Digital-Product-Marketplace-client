import {
  authFetch,
  type ApiSellerApplication,
  type ApiSellerApplicationStatus,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminSellerFilters = {
  page?: number
  limit?: number
  search?: string
  status?: ApiSellerApplicationStatus | "all"
}

type ApplicationsResponse = {
  data?: ApiSellerApplication[]
  meta?: PaginationMeta
  message?: string
}

type ApplicationResponse = {
  data?: ApiSellerApplication
  message?: string
}

/** GET /admin/sellers - paginated, searchable and filterable. */
export async function fetchSellerApplications(filters: AdminSellerFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/sellers?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as ApplicationsResponse | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load seller applications")
  }

  return { applications: body.data, meta: body.meta }
}

/** GET /admin/sellers/:id - full application for review. */
export async function fetchSellerApplication(applicationId: string) {
  const response = await authFetch(`/admin/sellers/${applicationId}`)
  const body = (await response.json().catch(() => null)) as ApplicationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load the application")
  }

  return body.data
}

/** PATCH /admin/sellers/:id/approve - also promotes the applicant to seller. */
export async function approveSellerApplication(applicationId: string) {
  const response = await authFetch(`/admin/sellers/${applicationId}/approve`, {
    method: "PATCH",
  })
  const body = (await response.json().catch(() => null)) as ApplicationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't approve the application")
  }

  return body.data
}

/** PATCH /admin/sellers/:id/reject - requires a reason. */
export async function rejectSellerApplication(applicationId: string, reason: string) {
  const response = await authFetch(`/admin/sellers/${applicationId}/reject`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ reason }),
  })
  const body = (await response.json().catch(() => null)) as ApplicationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't reject the application")
  }

  return body.data
}
