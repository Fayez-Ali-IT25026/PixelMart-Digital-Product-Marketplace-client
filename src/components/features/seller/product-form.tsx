"use client"

import { useEffect, useState, type FormEvent, type ReactNode } from "react"

import { Loader2, PackagePlus } from "lucide-react"

import { ProductImagesField } from "@/components/features/seller/product-images-field"
import { FieldError } from "@/components/shared/field-error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import type { ApiCategory } from "@/lib/api/client"
import { fetchPublicCategories } from "@/lib/api/public-categories"
import { PRODUCT_FILE_TYPES, type ProductFileType } from "@/lib/constants/product"
import { cn } from "@/lib/utils"

export type FormValues = {
  name: string
  shortDescription: string
  description: string
  category: string
  price: string
  discountPrice: string
  stock: string
  brand: string
  sku: string
  fileType: string
  fileSizeMb: string
  fileUrl: string
  tags: string
}

export type ProductFormPayload = {
  name: string
  shortDescription?: string
  description: string
  category: string
  price: number
  discountPrice?: number
  stock: number
  images: string[]
  brand: string
  sku: string
  fileType?: ProductFileType
  fileSizeBytes?: number
  fileUrl?: string
  tags?: string[]
}

type FieldErrors = Partial<Record<keyof FormValues | "images", string>>

export const defaultFormValues: FormValues = {
  name: "",
  shortDescription: "",
  description: "",
  category: "",
  price: "",
  discountPrice: "",
  stock: "1",
  brand: "",
  sku: "",
  fileType: "",
  fileSizeMb: "",
  fileUrl: "",
  tags: "",
}

type ProductFormProps = {
  initialValues: FormValues
  initialImages: string[]
  onSubmit: (payload: ProductFormPayload) => Promise<boolean> | boolean
  /** Single-column layout for narrow hosts such as dialogs. */
  compact?: boolean
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
      <h2 className="font-heading text-base font-semibold tracking-tight text-ink">{title}</h2>
      {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  )
}

/**
 * Shared product form used by the Add Product page and the edit dialog.
 * The parent decides what happens with the submitted payload via `onSubmit`.
 */
export function ProductForm({
  initialValues,
  initialImages,
  onSubmit,
  compact = false,
}: ProductFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [images, setImages] = useState<string[]>(initialImages)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  // Categories come from the backend (active categories with approved products).
  const [categoryOptions, setCategoryOptions] = useState<ApiCategory[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      setCategoriesLoading(true)
      setCategoriesError(null)
      try {
        const data = await fetchPublicCategories()
        if (!cancelled) setCategoryOptions(data)
      } catch {
        if (!cancelled) {
          setCategoriesError("Couldn't load categories. Refresh and try again.")
        }
      } finally {
        if (!cancelled) setCategoriesLoading(false)
      }
    }

    void loadCategories()
    return () => {
      cancelled = true
    }
  }, [])

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate() {
    const next: FieldErrors = {}

    if (values.name.trim().length < 3) next.name = "Name must be at least 3 characters."
    if (values.shortDescription.trim().length < 10) {
      next.shortDescription = "Add a short summary (at least 10 characters)."
    } else if (values.shortDescription.length > 300) {
      next.shortDescription = "Short description must be 300 characters or less."
    }
    if (values.description.trim().length < 10) {
      next.description = "Tell shoppers a bit more (at least 10 characters)."
    }
    if (!values.category) next.category = "Choose a category."

    const price = Number(values.price)
    if (!values.price || Number.isNaN(price) || price <= 0) {
      next.price = "Enter a price greater than 0."
    }

    if (values.discountPrice) {
      const discount = Number(values.discountPrice)
      if (Number.isNaN(discount) || discount <= 0) {
        next.discountPrice = "Enter a valid discount price."
      } else if (discount >= price) {
        next.discountPrice = "Discount must be lower than the price."
      }
    }

    const stock = Number(values.stock)
    if (!values.stock || !Number.isInteger(stock) || stock < 0) {
      next.stock = "Stock must be 0 or more."
    }

    if (images.length === 0) next.images = "Add at least one product image."

    if (values.fileSizeMb) {
      const size = Number(values.fileSizeMb)
      if (Number.isNaN(size) || size < 0) next.fileSizeMb = "Enter a size in MB."
    }

    if (values.fileUrl.trim()) {
      try {
        const parsed = new URL(values.fileUrl.trim())
        // Never allow javascript: or other schemes in a link buyers will open.
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          next.fileUrl = "Only http(s) links are allowed."
        }
      } catch {
        next.fileUrl = "Enter a valid URL."
      }
    }

    const tagList = values.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    if (tagList.length > 8) next.tags = "Use at most 8 tags."
    else if (tagList.some((tag) => tag.length > 24)) {
      next.tags = "Each tag must be 24 characters or less."
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const payload: ProductFormPayload = {
        name: values.name.trim(),
        shortDescription: values.shortDescription.trim(),
        description: values.description.trim(),
        category: values.category,
        price: Number(values.price),
        discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,
        stock: Number(values.stock),
        images,
        brand: values.brand.trim(),
        sku: values.sku.trim(),
        fileType: values.fileType
          ? (values.fileType as ProductFileType)
          : undefined,
        fileSizeBytes: values.fileSizeMb
          ? Math.round(Number(values.fileSizeMb) * 1024 * 1024)
          : undefined,
        fileUrl: values.fileUrl.trim() || undefined,
        tags: values.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      }

      const ok = await onSubmit(payload)

      // Let the parent reset the form after a successful create/update.
      if (ok) {
        setValues(initialValues)
        setImages(initialImages)
        setErrors({})
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("grid gap-4", !compact && "lg:grid-cols-[1fr_340px]")}
      noValidate
    >
      <div className="flex flex-col gap-4">
        <FormSection title="Product details" description="What are you selling?">
          <div>
            <Label htmlFor="name">Product name</Label>
            <Input
              id="name"
              value={values.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Aurora Max Headphones"
              aria-invalid={Boolean(errors.name)}
              className="mt-1.5 h-10 rounded-xl"
            />
            <FieldError message={errors.name} />
          </div>

          <div>
            <Label htmlFor="shortDescription">Short description</Label>
            <Input
              id="shortDescription"
              value={values.shortDescription}
              onChange={(event) => update("shortDescription", event.target.value)}
              placeholder="One line shown on product cards"
              maxLength={300}
              aria-invalid={Boolean(errors.shortDescription)}
              className="mt-1.5 h-10 rounded-xl"
            />
            <FieldError message={errors.shortDescription} />
          </div>

          <div>
            <Label htmlFor="description">Full description</Label>
            <Textarea
              id="description"
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Describe the product, what's included and who it's for…"
              rows={4}
              aria-invalid={Boolean(errors.description)}
              className="mt-1.5 rounded-xl"
            />
            <FieldError message={errors.description} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="category">Category</Label>
              <NativeSelect
                id="category"
                value={values.category}
                onChange={(event) => update("category", event.target.value)}
                aria-invalid={Boolean(errors.category)}
                disabled={categoriesLoading}
                className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
              >
                <NativeSelectOption value="">
                  {categoriesLoading ? "Loading categories…" : "Select a category"}
                </NativeSelectOption>
                {/* Keep the current value selectable even if it is no longer active. */}
                {[
                  ...new Set([
                    ...categoryOptions.map((category) => category.name),
                    ...(values.category ? [values.category] : []),
                  ]),
                ].map((name) => (
                  <NativeSelectOption key={name} value={name}>
                    {name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              {categoriesError ? (
                <p className="mt-1 text-xs text-destructive">{categoriesError}</p>
              ) : null}
              <FieldError message={errors.category} />
            </div>

            <div>
              <Label htmlFor="brand">Brand (optional)</Label>
              <Input
                id="brand"
                value={values.brand}
                onChange={(event) => update("brand", event.target.value)}
                placeholder="PixelMart Labs"
                className="mt-1.5 h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="sku">SKU (optional)</Label>
              <Input
                id="sku"
                value={values.sku}
                onChange={(event) => update("sku", event.target.value)}
                placeholder="PM-AUR-001"
                className="mt-1.5 h-10 rounded-xl"
              />
            </div>

            <div>
              <Label htmlFor="fileType">File type (optional)</Label>
              <NativeSelect
                id="fileType"
                value={values.fileType}
                onChange={(event) => update("fileType", event.target.value)}
                className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
              >
                <NativeSelectOption value="">Not specified</NativeSelectOption>
                {PRODUCT_FILE_TYPES.map((type) => (
                  <NativeSelectOption key={type} value={type}>
                    {type}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div>
              <Label htmlFor="fileSizeMb">File size (MB)</Label>
              <Input
                id="fileSizeMb"
                type="number"
                min="0"
                step="0.1"
                inputMode="decimal"
                value={values.fileSizeMb}
                onChange={(event) => update("fileSizeMb", event.target.value)}
                placeholder="e.g. 12.5"
                aria-invalid={Boolean(errors.fileSizeMb)}
                className="mt-1.5 h-10 rounded-xl"
              />
              <FieldError message={errors.fileSizeMb} />
            </div>
          </div>

          <div>
            <Label htmlFor="fileUrl">Download file URL (optional)</Label>
            <Input
              id="fileUrl"
              value={values.fileUrl}
              onChange={(event) => update("fileUrl", event.target.value)}
              placeholder="https://storage.example.com/product.zip"
              aria-invalid={Boolean(errors.fileUrl)}
              className="mt-1.5 h-10 rounded-xl"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Buyers receive this link only after payment.
            </p>
            <FieldError message={errors.fileUrl} />
          </div>

          <div>
            <Label htmlFor="tags">Tags (optional)</Label>
            <Input
              id="tags"
              value={values.tags}
              onChange={(event) => update("tags", event.target.value)}
              placeholder="audio, wireless, premium"
              aria-invalid={Boolean(errors.tags)}
              className="mt-1.5 h-10 rounded-xl"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Comma separated, up to 8 tags.
            </p>
            <FieldError message={errors.tags} />
          </div>
        </FormSection>

        <FormSection title="Pricing & inventory" description="All amounts are in Taka.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="29900"
                aria-invalid={Boolean(errors.price)}
                className="mt-1.5 h-10 rounded-xl"
              />
              <FieldError message={errors.price} />
            </div>

            <div>
              <Label htmlFor="discountPrice">Discount price (optional)</Label>
              <Input
                id="discountPrice"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.discountPrice}
                onChange={(event) => update("discountPrice", event.target.value)}
                placeholder="24900"
                aria-invalid={Boolean(errors.discountPrice)}
                className="mt-1.5 h-10 rounded-xl"
              />
              <FieldError message={errors.discountPrice} />
            </div>
          </div>

          <div className="sm:max-w-[calc(50%-0.5rem)]">
            <Label htmlFor="stock">Stock quantity</Label>
            <Input
              id="stock"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={values.stock}
              onChange={(event) => update("stock", event.target.value)}
              aria-invalid={Boolean(errors.stock)}
              className="mt-1.5 h-10 rounded-xl"
            />
            <FieldError message={errors.stock} />
          </div>
        </FormSection>
      </div>

      <div className="flex flex-col gap-4">
        <FormSection title="Product images" description="Up to 6 images. The first one is the cover.">
          <ProductImagesField
            images={images}
            onChange={(next) => {
              setImages(next)
              setErrors((current) => ({ ...current, images: undefined }))
            }}
            error={errors.images}
          />
        </FormSection>

        <FormSection title="Review & publishing">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Every product is reviewed by an admin before it appears in the
            marketplace. Saving changes to an approved product sends it back for
            review.
          </p>

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-full text-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving product…
              </>
            ) : (
              <>
                <PackagePlus className="size-4" />
                Save product
              </>
            )}
          </Button>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Products are saved to your seller account. You can edit or unpublish them
            later from My Products.
          </p>
        </FormSection>
      </div>
    </form>
  )
}
