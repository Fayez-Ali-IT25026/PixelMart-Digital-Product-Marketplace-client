"use client"

import { useEffect, useState } from "react"

import { Loader2, Package } from "lucide-react"

import { ProductStatusBadge } from "@/components/shared/product-status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchAdminProduct } from "@/lib/api/admin-products"
import type { AdminApiProduct } from "@/lib/api/client"
import { formatDate, formatPrice, getInitials } from "@/lib/utils"

type ProductDetailsDialogProps = {
  productId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-ink">{value}</dd>
    </div>
  )
}

export function ProductDetailsDialog({
  productId,
  open,
  onOpenChange,
}: ProductDetailsDialogProps) {
  const [product, setProduct] = useState<AdminApiProduct | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !productId) return
    const id = productId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setProduct(null)

      try {
        const data = await fetchAdminProduct(id)
        if (!cancelled) setProduct(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load the product")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [open, productId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Product details</DialogTitle>
          <DialogDescription>
            Full listing information for moderation.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading product…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : product ? (
          <div className="flex flex-col gap-5">
            {product.images.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {product.images.map((src, index) => (
                  <div
                    key={src}
                    className={
                      index === 0
                        ? "col-span-3 overflow-hidden rounded-xl border border-border bg-muted"
                        : "aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL */}
                    <img
                      src={src}
                      alt={`${product.name} image ${index + 1}`}
                      className={index === 0 ? "max-h-56 w-full object-cover" : "size-full object-cover"}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground">
                <Package className="size-6" />
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-semibold text-ink">
                  {product.name}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {product.category} · {product.brand ?? "No brand"}
                </p>
              </div>
              <ProductStatusBadge status={product.status} />
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Price" value={formatPrice(product.price)} />
              <Detail
                label="Discount price"
                value={product.discountPrice ? formatPrice(product.discountPrice) : "—"}
              />
              <Detail label="Stock" value={product.stock} />
              <Detail label="Submitted" value={formatDate(product.createdAt)} />
              <Detail
                label="Reviewed"
                value={
                  product.reviewedAt
                    ? `${formatDate(product.reviewedAt)}${product.reviewedByName ? ` · ${product.reviewedByName}` : ""}`
                    : "Not reviewed"
                }
              />
              <Detail label="Archived" value={formatDate(product.archivedAt)} />
            </dl>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h4 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Seller
              </h4>
              <div className="mt-2.5 flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                    {getInitials(product.sellerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {product.sellerName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {product.sellerEmail}
                  </p>
                </div>
              </div>
            </div>

            {product.status === "rejected" && product.rejectionReason ? (
              <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                <h4 className="text-[10px] font-semibold tracking-[0.14em] text-destructive uppercase">
                  Rejection reason
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-destructive">
                  {product.rejectionReason}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
