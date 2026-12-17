"use client"

import { useEffect, useState } from "react"

import { Loader2 } from "lucide-react"

import {
  UserRoleBadge,
  UserStatusBadge,
} from "@/components/features/admin/users/user-badges"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchUser } from "@/lib/api/admin-users"
import type { ApiUser } from "@/lib/api/client"
import { formatDate, getInitials } from "@/lib/utils"

type UserDetailsDialogProps = {
  userId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UserDetailsDialog({
  userId,
  open,
  onOpenChange,
}: UserDetailsDialogProps) {
  const [user, setUser] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !userId) return
    const id = userId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setUser(null)

      try {
        const data = await fetchUser(id)
        if (!cancelled) setUser(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load user")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [open, userId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">User details</DialogTitle>
          <DialogDescription>
            Profile information for this account.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading user…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : user ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                <AvatarFallback className="bg-ink text-xs font-semibold text-paper">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Role
                </dt>
                <dd className="mt-1">
                  <UserRoleBadge role={user.role} />
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Account status
                </dt>
                <dd className="mt-1">
                  <UserStatusBadge status={user.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Registered
                </dt>
                <dd className="mt-1 text-ink">{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Email verified
                </dt>
                <dd className="mt-1 text-ink">{user.emailVerified ? "Yes" : "No"}</dd>
              </div>
            </dl>

            <p className="border-t pt-3 font-mono text-[11px] break-all text-muted-foreground">
              {user.id}
            </p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
