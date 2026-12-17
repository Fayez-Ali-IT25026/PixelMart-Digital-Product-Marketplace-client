import {
  authFetch,
  type ApiUser,
  type ApiUserRole,
  type ApiUserStatus,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminUserFilters = {
  page?: number
  limit?: number
  search?: string
  role?: ApiUserRole | "all"
  status?: ApiUserStatus | "all"
}

type UsersResponse = {
  data?: ApiUser[]
  meta?: PaginationMeta
  message?: string
}

type UserResponse = {
  data?: ApiUser
  message?: string
}

/** GET /admin/users - paginated, searchable and filterable. */
export async function fetchUsers(filters: AdminUserFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.role && filters.role !== "all") params.set("role", filters.role)
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/users?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as UsersResponse | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load users")
  }

  return { users: body.data, meta: body.meta }
}

/** GET /admin/users/:id - safe profile details. */
export async function fetchUser(userId: string) {
  const response = await authFetch(`/admin/users/${userId}`)
  const body = (await response.json().catch(() => null)) as UserResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load user")
  }

  return body.data
}

async function mutateUser(userId: string, action: string, init?: RequestInit) {
  const response = await authFetch(`/admin/users/${userId}/${action}`, {
    method: "PATCH",
    ...init,
  })
  const body = (await response.json().catch(() => null)) as UserResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "The request failed")
  }

  return body.data
}

export function updateUserRole(userId: string, role: ApiUserRole) {
  return mutateUser(userId, "role", {
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ role }),
  })
}

export function blockUser(userId: string) {
  return mutateUser(userId, "block")
}

export function unblockUser(userId: string) {
  return mutateUser(userId, "unblock")
}
