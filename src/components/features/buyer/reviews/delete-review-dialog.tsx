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
import type { ApiMyReview } from "@/lib/api/client"
import { deleteReview } from "@/lib/api/reviews"

type DeleteReviewDialogProps = {
  review: ApiMyReview | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export function DeleteReviewDialog({
  review,
  open,
  onOpenChange,
  onDeleted,
}: DeleteReviewDialogProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleConfirm() {
    if (!review || deleting) return

    setDeleting(true)
    try {
      await deleteReview(review.id)
      toast.add({ title: "Review deleted", type: "success" })
      onOpenChange(false)
      onDeleted()
    } catch (err) {
      toast.add({
        title: "Couldn't delete your review",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this review?</AlertDialogTitle>
          <AlertDialogDescription>
            {review
              ? `Your review of "${review.product?.name ?? "this product"}" will be permanently removed and the product rating recalculated.`
              : "This review will be permanently removed."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={deleting}
            onClick={() => void handleConfirm()}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {deleting ? "Deleting…" : "Delete review"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
