"use client"

import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ApiAdminReview } from "@/lib/api/client"
import { removeAdminReview } from "@/lib/api/admin-reviews"

type RemoveReviewDialogProps = {
  review: ApiAdminReview | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRemoved: () => void
}

export function RemoveReviewDialog({
  review,
  open,
  onOpenChange,
  onRemoved,
}: RemoveReviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {review ? (
          // Keyed by review so the reason resets for every target.
          <RemoveReviewForm
            key={review.id}
            review={review}
            onOpenChange={onOpenChange}
            onRemoved={onRemoved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function RemoveReviewForm({
  review,
  onOpenChange,
  onRemoved,
}: {
  review: ApiAdminReview
  onOpenChange: (open: boolean) => void
  onRemoved: () => void
}) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = reason.trim()
    if (!trimmed) {
      setError("Please enter a moderation reason.")
      return
    }

    setError(null)
    setSaving(true)
    try {
      await removeAdminReview(review.id, trimmed)
      toast.add({
        title: "Review removed",
        description: "It is hidden from the marketplace and kept for auditing.",
        type: "success",
      })
      onOpenChange(false)
      onRemoved()
    } catch (err) {
      toast.add({
        title: "Couldn't remove review",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle className="text-base font-semibold">Remove review</DialogTitle>
        <DialogDescription>
          {review.reviewerName} · {review.productName}
        </DialogDescription>
      </DialogHeader>

      <div>
        <Label htmlFor="moderation-reason">Moderation reason</Label>
        <Textarea
          id="moderation-reason"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setError(null)
          }}
          rows={4}
          maxLength={500}
          placeholder="Explain why this review violates the platform rules…"
          aria-invalid={Boolean(error)}
          className="mt-1.5 rounded-xl"
        />
        {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          The review is hidden publicly and the reason is stored for auditing.
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={saving}>
          {saving ? "Removing…" : "Remove review"}
        </Button>
      </div>
    </form>
  )
}
