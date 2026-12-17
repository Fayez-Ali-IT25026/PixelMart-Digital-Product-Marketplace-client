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
import { approveSellerApplication } from "@/lib/api/admin-sellers"
import type { ApiSellerApplication } from "@/lib/api/client"

type ApproveApplicationDialogProps = {
  application: ApiSellerApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function ApproveApplicationDialog({
  application,
  open,
  onOpenChange,
  onChanged,
}: ApproveApplicationDialogProps) {
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    if (!application || saving) return

    setSaving(true)
    try {
      const updated = await approveSellerApplication(application.id)
      toast.add({
        title: "Application approved",
        description: `${updated.applicantName} is now a seller.`,
        type: "success",
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Couldn't approve application",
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
          <AlertDialogTitle>Approve this application?</AlertDialogTitle>
          <AlertDialogDescription>
            {application
              ? `"${application.applicantName}" will immediately be granted Seller permissions and access to the Seller Dashboard.`
              : "This applicant will be granted Seller permissions."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={saving}
            onClick={() => void handleConfirm()}
          >
            {saving ? "Approving…" : "Approve application"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
