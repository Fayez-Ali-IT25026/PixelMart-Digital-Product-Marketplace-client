"use client"

import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "@/components/ui/toast"
import { blockUser, unblockUser } from "@/lib/api/admin-users"
import type { ApiUser } from "@/lib/api/client"
import { cn } from "@/lib/utils"

type UserStatusDialogProps = {
  user: ApiUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

/** Confirmation for blocking or unblocking an account. */
export function UserStatusDialog({
  user,
  open,
  onOpenChange,
  onChanged,
}: UserStatusDialogProps) {
  const [saving, setSaving] = useState(false)
  const blocking = user?.status !== "blocked"

  async function handleConfirm() {
    if (!user || saving) return

    setSaving(true)
    try {
      const updated = blocking ? await blockUser(user.id) : await unblockUser(user.id)
      toast.add({
        title: blocking ? "User blocked" : "User unblocked",
        description: blocking
          ? `${updated.name} can no longer use protected APIs.`
          : `${updated.name} can use the platform again.`,
        type: "success",
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: blocking ? "Couldn't block user" : "Couldn't unblock user",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {blocking ? "Block this user?" : "Unblock this user?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {blocking
              ? `"${user?.name ?? "This user"}" will immediately lose access to every protected API, even with an existing session.`
              : `"${user?.name ?? "This user"}" will regain access to the platform right away.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={saving}
            onClick={() => void handleConfirm()}
            className={cn(
              blocking &&
                "bg-destructive text-white hover:bg-destructive/90"
            )}
          >
            {saving ? "Working…" : blocking ? "Block user" : "Unblock user"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
