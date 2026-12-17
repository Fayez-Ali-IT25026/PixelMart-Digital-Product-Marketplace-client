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
import { deleteProduct } from "@/lib/api/admin-products"
import type { AdminApiProduct } from "@/lib/api/client"

type DeleteProductDialogProps = {
  product: AdminApiProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function DeleteProductDialog({
  product,
  open,
  onOpenChange,
  onChanged,
}: DeleteProductDialogProps) {
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    if (!product || saving) return

    setSaving(true)
    try {
      await deleteProduct(product.id)
      toast.add({
        title: "Product deleted",
        description: `"${product.name}" was permanently removed.`,
        type: "success",
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Couldn't delete product",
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
          <AlertDialogTitle>Delete this product permanently?</AlertDialogTitle>
          <AlertDialogDescription>
            {product
              ? `"${product.name}" will be removed from the database. This cannot be undone.`
              : "This product will be removed permanently."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={saving}
            onClick={() => void handleConfirm()}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {saving ? "Deleting…" : "Delete permanently"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
