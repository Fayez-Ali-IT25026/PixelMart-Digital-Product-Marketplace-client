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
import { rejectProduct } from "@/lib/api/admin-products"
import type { AdminApiProduct } from "@/lib/api/client"

type RejectProductDialogProps = {
  product: AdminApiProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function RejectProductDialog({
  product,
  open,
  onOpenChange,
  onChanged,
}: RejectProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {product ? (
          // Keyed by product so the reason resets for every target.
          <RejectForm
            key={product.id}
            product={product}
            onOpenChange={onOpenChange}
            onChanged={onChanged}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function RejectForm({
  product,
  onOpenChange,
  onChanged,
}: {
  product: AdminApiProduct
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = reason.trim()
    if (!trimmed) {
      setError("Please explain why this product is rejected.")
      return
    }

    setError(null)
    setSaving(true)
    try {
      await rejectProduct(product.id, trimmed)
      toast.add({
        title: "Product rejected",
        description: `The seller of "${product.name}" can now see the reason.`,
        type: "success",
      })
      onOpenChange(false)
      onChanged()
    } catch (err) {
      toast.add({
        title: "Couldn't reject product",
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
        <DialogTitle className="text-base font-semibold">Reject product</DialogTitle>
        <DialogDescription>
          {product.name} · {product.sellerName}
        </DialogDescription>
      </DialogHeader>

      <div>
        <Label htmlFor="product-rejection-reason">Rejection reason</Label>
        <Textarea
          id="product-rejection-reason"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setError(null)
          }}
          rows={4}
          placeholder="Explain what the seller needs to fix before resubmitting…"
          aria-invalid={Boolean(error)}
          className="mt-1.5 rounded-xl"
        />
        {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          The seller will see this reason on their My Products page.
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
          {saving ? "Rejecting…" : "Reject product"}
        </Button>
      </div>
    </form>
  )
}
