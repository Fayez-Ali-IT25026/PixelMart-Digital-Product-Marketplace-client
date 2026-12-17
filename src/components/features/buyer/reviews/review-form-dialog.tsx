"use client"

import { useState, type FormEvent } from "react"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ApiMyReview, ApiReviewableProduct } from "@/lib/api/client"
import { createReview, updateReview } from "@/lib/api/reviews"

export type ReviewFormTarget =
  | { mode: "create"; product: ApiReviewableProduct }
  | { mode: "edit"; review: ApiMyReview }

type ReviewFormDialogProps = {
  target: ReviewFormTarget | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function ReviewFormDialog({
  target,
  open,
  onOpenChange,
  onSaved,
}: ReviewFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {target ? (
          <ReviewForm
            key={target.mode === "create" ? target.product.id : target.review.id}
            target={target}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function ReviewForm({
  target,
  onOpenChange,
  onSaved,
}: {
  target: ReviewFormTarget
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const editing = target.mode === "edit"
  const [rating, setRating] = useState(String(editing ? target.review.rating : 5))
  const [text, setText] = useState(editing ? target.review.text : "")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const productName = editing
    ? (target.review.product?.name ?? "this product")
    : target.product.name

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = text.trim()
    if (trimmed.length < 3) {
      setError("Write at least a few words.")
      return
    }

    setError(null)
    setSaving(true)
    try {
      if (target.mode === "edit") {
        await updateReview(target.review.id, {
          rating: Number(rating),
          text: trimmed,
        })
        toast.add({ title: "Review updated", type: "success" })
      } else {
        await createReview({
          productId: target.product.id,
          rating: Number(rating),
          text: trimmed,
        })
        toast.add({ title: "Review published", type: "success" })
      }
      onOpenChange(false)
      onSaved()
    } catch (err) {
      toast.add({
        title: "Couldn't save your review",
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
        <DialogTitle className="text-base font-semibold">
          {editing ? "Edit your review" : "Write a review"}
        </DialogTitle>
        <DialogDescription>{productName}</DialogDescription>
      </DialogHeader>

      <div>
        <Label htmlFor="my-review-rating">Rating</Label>
        <NativeSelect
          id="my-review-rating"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <NativeSelectOption key={value} value={String(value)}>
              {value} star{value === 1 ? "" : "s"}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div>
        <Label htmlFor="my-review-text">Your review</Label>
        <Textarea
          id="my-review-text"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setError(null)
          }}
          rows={5}
          maxLength={1000}
          placeholder="What did you like or dislike?"
          aria-invalid={Boolean(error)}
          className="mt-1.5 rounded-xl"
        />
        {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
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
        <Button type="submit" disabled={saving || text.trim().length < 3}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {saving ? "Saving…" : editing ? "Save review" : "Publish review"}
        </Button>
      </div>
    </form>
  )
}
