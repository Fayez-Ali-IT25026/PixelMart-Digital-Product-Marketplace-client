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
import { archiveProduct } from "@/lib/api/admin-products"
import type { AdminApiProduct } from "@/lib/api/client"

type ArchiveProductDialogProps = {
  product: AdminApiProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function ArchiveProductDialog({
  product,
  open,
  onOpenChange,
  onChanged,
}: ArchiveProductDialogProps) {
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    if (!product || saving) return

    setSaving(true)
    try {
      await archiveProduct(product.id)
      toast.add({
        title: "Product archived",
        description: `"${product.name}" is no longer available in the marketplace.`,
        type: "success",
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Couldn't archive product",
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
          <AlertDialogTitle>Archive this product?</AlertDialogTitle>
          <AlertDialogDescription>
            {product
              ? `"${product.name}" will no longer be publicly available for purchase. It stays in the database and can still be reviewed by admins.`
              : "This product will no longer be publicly available."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={saving} onClick={() => void handleConfirm()}>
            {saving ? "Archiving…" : "Archive product"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
