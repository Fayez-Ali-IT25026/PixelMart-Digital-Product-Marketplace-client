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
import { approveProduct } from "@/lib/api/admin-products"
import type { AdminApiProduct } from "@/lib/api/client"

type ApproveProductDialogProps = {
  product: AdminApiProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

export function ApproveProductDialog({
  product,
  open,
  onOpenChange,
  onChanged,
}: ApproveProductDialogProps) {
  const [saving, setSaving] = useState(false)

  async function handleConfirm() {
    if (!product || saving) return

    setSaving(true)
    try {
      await approveProduct(product.id)
      toast.add({
        title: "Product approved",
        description: `"${product.name}" is now eligible for the public marketplace.`,
        type: "success",
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Couldn't approve product",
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
          <AlertDialogTitle>Approve this product?</AlertDialogTitle>
          <AlertDialogDescription>
            {product
              ? `"${product.name}" will become eligible for public marketplace visibility.`
              : "This product will become eligible for public visibility."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={saving} onClick={() => void handleConfirm()}>
            {saving ? "Approving…" : "Approve product"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
