"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import { Package, Search, X } from "lucide-react"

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
import { ProductStatusBadge } from "@/components/shared/product-status-badge"
import { StarRating } from "@/components/shared/star-rating"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ProductForm,
  type FormValues,
  type ProductFormPayload,
} from "@/components/features/seller/product-form"
import { ApiProduct, authFetch, type ApiProductStatus } from "@/lib/api/client"
import { categories } from "@/lib/data/categories"
import { cn, formatDate, formatPrice } from "@/lib/utils"
import { toast } from "@/components/ui/toast"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

type StatusFilter = "all" | ApiProductStatus

const PAGE_LIMIT = 8

function formValuesFromProduct(product: ApiProduct): FormValues {
  return {
    name: product.name,
    shortDescription: product.shortDescription ?? "",
    description: product.description,
    category: product.category,
    price: String(product.price),
    discountPrice: product.discountPrice != null ? String(product.discountPrice) : "",
    stock: String(product.stock),
    brand: product.brand ?? "",
    sku: product.sku ?? "",
    tags: (product.tags ?? []).join(", "),
  }
}

export default function MyProductsPage() {
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiProduct | null>(null)
  const [editing, setEditing] = useState<ApiProduct | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // One API request per pause in typing, not per keystroke.
  const debouncedSearch = useDebouncedValue(search, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        const querySearch = debouncedSearch.trim()
        if (querySearch) params.set("search", querySearch)
        if (category) params.set("category", category)
        if (statusFilter !== "all") params.set("status", statusFilter)
        params.set("page", String(page))
        params.set("limit", String(PAGE_LIMIT))

        const response = await authFetch(`/products?${params.toString()}`)
        const data = (await response.json().catch(() => null)) as
          | { data?: ApiProduct[]; meta?: { total: number }; message?: string }
          | null

        if (!response.ok || !data || !data.data) {
          throw new Error(data?.message ?? "Failed to load products")
        }
        if (cancelled) return
        setProducts(data.data)
        setTotal(data.meta?.total ?? data.data.length)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message !== "Failed to load products"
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
  }, [debouncedSearch, category, statusFilter, page, refreshKey])

  async function handleDelete(product: ApiProduct) {
    try {
      const response = await authFetch(`/products/${product._id}`, {
        method: "DELETE",
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.add({
          title: "Couldn't delete product",
          description: data?.message ?? "Please try again.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Product deleted",
        description: `"${product.name}" was deleted.`,
        type: "success",
      })
      setProducts((current) => current.filter((item) => item._id !== product._id))
      setTotal((current) => Math.max(0, current - 1))

      // Don't leave the seller on a now-empty last page.
      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1)
      }
    } catch {
      toast.add({
        title: "Couldn't delete product",
        description: "The server is unreachable. Please try again.",
        type: "error",
      })
    }
  }

  async function handleEditSubmit(
    payload: ProductFormPayload,
    file: File | null
  ): Promise<boolean> {
    if (!editing) return false

    try {
      const response = await authFetch(`/products/${editing._id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.add({
          title: "Couldn't update product",
          description:
            data?.errors?.[0]?.message ?? data?.message ?? "Please try again.",
          type: "error",
        })
        return false
      }

      if (file) {
        const body = new FormData()
        body.append("file", file)

        const uploadResponse = await authFetch(`/products/${editing._id}/file`, {
          method: "POST",
          body,
        })

        if (!uploadResponse.ok) {
          const uploadData = await uploadResponse.json().catch(() => null)
          toast.add({
            title: "Changes saved, but the file upload failed",
            description:
              uploadData?.message ?? "Open the product again to retry the upload.",
            type: "error",
          })
          setEditing(null)
          setRefreshKey((key) => key + 1)
          return false
        }
      }

      // Editing resubmits the product as pending, so reload instead of
      // patching the row (it may no longer match the active status filter).
      setRefreshKey((key) => key + 1)

      toast.add({
        title: "Product updated",
        description: `"${payload.name}" was saved.`,
        type: "success",
      })
      setEditing(null)
      return true
    } catch {
      toast.add({
        title: "Couldn't update product",
        description: "The server is unreachable. Please try again.",
        type: "error",
      })
      return false
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT))

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Everything you have listed as a seller.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/new"
          className={cn(buttonVariants(), "h-10 rounded-full px-5 text-sm")}
        >
          Add Product
        </Link>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center sm:gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search products…"
            className="h-10 rounded-xl pr-10 pl-10"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setPage(1)
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <NativeSelect
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          className="w-full sm:w-auto [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="">All categories</NativeSelectOption>
          {categories.map((item) => (
            <NativeSelectOption key={item.slug} value={item.name}>
              {item.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as StatusFilter)
            setPage(1)
          }}
          className="w-full sm:w-auto [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="pending">Pending</NativeSelectOption>
          <NativeSelectOption value="approved">Approved</NativeSelectOption>
          <NativeSelectOption value="rejected">Rejected</NativeSelectOption>
          <NativeSelectOption value="archived">Archived</NativeSelectOption>
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <Package className="size-6" />
          No products found
          {search.trim() || category || statusFilter !== "all"
            ? " - try adjusting your filters."
            : " - add your first product to get started."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Image</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Sales</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const displayPrice =
                  product.discountPrice != null && product.discountPrice < product.price
                    ? product.discountPrice
                    : product.price

                return (
                  <TableRow key={product._id}>
                    <TableCell>
                      {product.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element -- product image from the seller
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <Package className="size-4" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{product.name}</div>
                      {product.brand ? (
                        <div className="text-xs text-muted-foreground">{product.brand}</div>
                      ) : null}
                      {product.status === "rejected" && product.rejectionReason ? (
                        <div
                          className="mt-0.5 line-clamp-2 max-w-64 text-xs text-destructive"
                          title={product.rejectionReason}
                        >
                          {product.rejectionReason}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{formatPrice(displayPrice)}</TableCell>
                    <TableCell>{product.sales ?? 0}</TableCell>
                    <TableCell>
                      {product.ratingCount > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <StarRating rating={product.ratingAverage} />
                          <span className="text-xs text-muted-foreground">
                            {product.ratingAverage.toFixed(1)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">No ratings</span>
                      )}
                    </TableCell>
                    <TableCell>{product.stock}</TableCell>
                    <TableCell>
                      <ProductStatusBadge status={product.status} />
                    </TableCell>
                    <TableCell>{formatDate(product.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={product.status === "archived"}
                          title={
                            product.status === "archived"
                              ? "Archived products cannot be edited"
                              : undefined
                          }
                          onClick={() => setEditing(product)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={product.status === "archived"}
                          title={
                            product.status === "archived"
                              ? "Archived products can only be deleted by an admin"
                              : undefined
                          }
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

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Page {page} of {totalPages}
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
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          {editing ? (
            <>
              <DialogTitle className="text-base font-semibold">
                Edit product
              </DialogTitle>
              <ProductForm
                compact
                initialValues={formValuesFromProduct(editing)}
                initialImages={editing.images ?? []}
                initialFile={
                  editing.fileName || editing.fileSizeBytes
                    ? {
                        name: editing.fileName ?? "Existing file",
                        sizeBytes: editing.fileSizeBytes,
                      }
                    : null
                }
                onSubmit={handleEditSubmit}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{deleteTarget?.name}&quot; will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  const target = deleteTarget
                  setDeleteTarget(null)
                  void handleDelete(target)
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
