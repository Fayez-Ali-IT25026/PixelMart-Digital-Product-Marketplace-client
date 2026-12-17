"use client"

import { useEffect, useState } from "react"

import { Package, RefreshCw, Search, ShieldAlert } from "lucide-react"

import { ApproveProductDialog } from "@/components/features/admin/products/approve-product-dialog"
import { ArchiveProductDialog } from "@/components/features/admin/products/archive-product-dialog"
import { DeleteProductDialog } from "@/components/features/admin/products/delete-product-dialog"
import { ProductDetailsDialog } from "@/components/features/admin/products/product-details-dialog"
import { RejectProductDialog } from "@/components/features/admin/products/reject-product-dialog"
import { ProductStatusBadge } from "@/components/shared/product-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchAdminProducts } from "@/lib/api/admin-products"
import type {
  AdminApiProduct,
  ApiProductStatus,
  PaginationMeta,
} from "@/lib/api/client"
import { categories } from "@/lib/data/categories"
import { formatDate, formatPrice } from "@/lib/utils"

const PAGE_LIMIT = 10

type StatusFilter = ApiProductStatus | "all"

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

export function AdminProductsView() {
  const [products, setProducts] = useState<AdminApiProduct[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [category, setCategory] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [approveTarget, setApproveTarget] = useState<AdminApiProduct | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminApiProduct | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<AdminApiProduct | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminApiProduct | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchAdminProducts({
          page,
          limit: PAGE_LIMIT,
          search,
          status,
          category,
        })
        if (cancelled) return

        // A filter change can leave us past the last page.
        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }

        setProducts(result.products)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load products. Please try again."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [page, search, status, category, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  const hasFilters = Boolean(search.trim()) || status !== "all" || Boolean(category)

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Products
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Moderate every listing on the marketplace.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={loading}
          className="w-fit rounded-full"
        >
          <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} />
          Refresh
        </Button>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by product, seller name or email…"
            aria-label="Search products"
            className="h-10 rounded-xl pl-10"
          />
        </div>

        <NativeSelect
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter)
            setPage(1)
          }}
          aria-label="Filter by status"
          className="w-full sm:w-40 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="pending">Pending</NativeSelectOption>
          <NativeSelectOption value="approved">Approved</NativeSelectOption>
          <NativeSelectOption value="rejected">Rejected</NativeSelectOption>
          <NativeSelectOption value="archived">Archived</NativeSelectOption>
        </NativeSelect>

        <NativeSelect
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          aria-label="Filter by category"
          className="w-full sm:w-40 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="">All categories</NativeSelectOption>
          {categories.map((item) => (
            <NativeSelectOption key={item.slug} value={item.name}>
              {item.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <Package className="size-6" />
          No products found
          {hasFilters ? " - try adjusting your filters." : "."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const pending = product.status === "pending"
                const archived = product.status === "archived"
                const rejected = product.status === "rejected"
                const displayPrice = product.discountPrice ?? product.price

                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                          <img
                            src={product.images[0]}
                            alt=""
                            className="size-9 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                            <Package className="size-4" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-48 truncate font-medium">{product.name}</p>
                          {product.status === "rejected" && product.rejectionReason ? (
                            <p
                              className="max-w-48 truncate text-xs text-destructive"
                              title={product.rejectionReason}
                            >
                              {product.rejectionReason}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <div className="max-w-40 truncate">{product.sellerName}</div>
                    </TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <div>{formatPrice(displayPrice)}</div>
                      {product.discountPrice ? (
                        <div className="text-xs text-muted-foreground line-through">
                          {formatPrice(product.price)}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <ProductStatusBadge status={product.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(product.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailsId(product.id)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          disabled={!pending}
                          onClick={() => setApproveTarget(product)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={rejected || archived}
                          onClick={() => setRejectTarget(product)}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={archived}
                          onClick={() => setArchiveTarget(product)}
                        >
                          Archive
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteTarget(product)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} product
              {meta.total === 1 ? "" : "s"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(meta.totalPages, current + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <ProductDetailsDialog
        productId={detailsId}
        open={detailsId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsId(null)
        }}
      />

      <ApproveProductDialog
        product={approveTarget}
        open={approveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null)
        }}
        onChanged={refresh}
      />

      <RejectProductDialog
        product={rejectTarget}
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
        onChanged={refresh}
      />

      <ArchiveProductDialog
        product={archiveTarget}
        open={archiveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null)
        }}
        onChanged={refresh}
      />

      <DeleteProductDialog
        product={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onChanged={refresh}
      />
    </div>
  )
}
