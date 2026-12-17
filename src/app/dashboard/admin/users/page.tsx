"use client"

import { useEffect, useState } from "react"

import { RefreshCw, Search, ShieldAlert, Users } from "lucide-react"

import { ChangeRoleDialog } from "@/components/features/admin/users/change-role-dialog"
import { UserDetailsDialog } from "@/components/features/admin/users/user-details-dialog"
import {
  UserRoleBadge,
  UserStatusBadge,
} from "@/components/features/admin/users/user-badges"
import { UserStatusDialog } from "@/components/features/admin/users/user-status-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchUsers } from "@/lib/api/admin-users"
import type {
  ApiUser,
  ApiUserRole,
  ApiUserStatus,
  PaginationMeta,
} from "@/lib/api/client"
import { formatDate, getInitials } from "@/lib/utils"

const PAGE_LIMIT = 10

type RoleFilter = ApiUserRole | "all"
type StatusFilter = ApiUserStatus | "all"

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ApiUser[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [role, setRole] = useState<RoleFilter>("all")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [detailsUserId, setDetailsUserId] = useState<string | null>(null)
  const [roleTarget, setRoleTarget] = useState<ApiUser | null>(null)
  const [statusTarget, setStatusTarget] = useState<ApiUser | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchUsers({
          page,
          limit: PAGE_LIMIT,
          search,
          role,
          status,
        })
        if (cancelled) return

        // A filter change can leave us past the last page.
        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }

        setUsers(result.users)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load users. Please try again."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [page, search, role, status, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  const hasFilters = Boolean(search.trim()) || role !== "all" || status !== "all"

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Users
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage accounts, roles and access across PIXELMART.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={loading}
          className="w-fit rounded-full"
        >
          <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} />
          Refresh
        </Button>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by name or email…"
            aria-label="Search users"
            className="h-10 rounded-xl pl-10"
          />
        </div>

        <NativeSelect
          value={role}
          onChange={(event) => {
            setRole(event.target.value as RoleFilter)
            setPage(1)
          }}
          aria-label="Filter by role"
          className="w-full sm:w-40 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All roles</NativeSelectOption>
          <NativeSelectOption value="admin">Admin</NativeSelectOption>
          <NativeSelectOption value="seller">Seller</NativeSelectOption>
          <NativeSelectOption value="buyer">Buyer</NativeSelectOption>
        </NativeSelect>

        <NativeSelect
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter)
            setPage(1)
          }}
          aria-label="Filter by account status"
          className="w-full sm:w-40 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="active">Active</NativeSelectOption>
          <NativeSelectOption value="blocked">Blocked</NativeSelectOption>
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <Users className="size-6" />
          No users found
          {hasFilters ? " - try adjusting your filters." : "."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Account status</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8">
                        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                        <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <UserRoleBadge role={user.role} />
                  </TableCell>
                  <TableCell>
                    <UserStatusBadge status={user.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailsUserId(user.id)}
                      >
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRoleTarget(user)}
                      >
                        Role
                      </Button>
                      <Button
                        variant={user.status === "blocked" ? "outline" : "destructive"}
                        size="sm"
                        onClick={() => setStatusTarget(user)}
                      >
                        {user.status === "blocked" ? "Unblock" : "Block"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} user
              {meta.total === 1 ? "" : "s"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(meta.totalPages, current + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <UserDetailsDialog
        userId={detailsUserId}
        open={detailsUserId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsUserId(null)
        }}
      />

      <ChangeRoleDialog
        user={roleTarget}
        open={roleTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRoleTarget(null)
        }}
        onChanged={refresh}
      />

      <UserStatusDialog
        user={statusTarget}
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null)
        }}
        onChanged={refresh}
      />
    </div>
  )
}
