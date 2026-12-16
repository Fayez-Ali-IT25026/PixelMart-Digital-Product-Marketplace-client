"use client"

import { useState, type FormEvent, type ReactNode } from "react"

import Link from "next/link"

import { ArrowLeft, Loader2, PackagePlus } from "lucide-react"

import { ProductImagesField } from "@/components/dashboard/seller/product-images-field"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { API_URL, getAuthToken } from "@/lib/api"
import { categories } from "@/lib/categories"
import { cn } from "@/lib/utils"

type FormValues = {
  name: string
  description: string
  category: string
  price: string
  discountPrice: string
  stock: string
  brand: string
  sku: string
  status: "draft" | "published"
}

type FieldErrors = Partial<Record<keyof FormValues | "images", string>>

const initialValues: FormValues = {
  name: "",
  description: "",
  category: "",
  price: "",
  discountPrice: "",
  stock: "1",
  brand: "",
  sku: "",
  status: "draft",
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

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1.5 text-xs text-destructive">{message}</p>
}

export default function AddProductPage() {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [images, setImages] = useState<string[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate() {
    const next: FieldErrors = {}

    if (values.name.trim().length < 3) next.name = "Name must be at least 3 characters."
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

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const token = await getAuthToken()
      if (!token) {
        toast.add({
          title: "Session expired",
          description: "Please sign in again to add products.",
          type: "error",
        })
        return
      }

      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: values.name.trim(),
          description: values.description.trim(),
          category: values.category,
          price: Number(values.price),
          discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,
          stock: Number(values.stock),
          images,
          brand: values.brand.trim() || undefined,
          sku: values.sku.trim() || undefined,
          status: values.status,
        }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.add({
          title: "Couldn't create product",
          description:
            data?.errors?.[0]?.message ?? data?.message ?? "Please try again.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Product created",
        description: `"${data?.data?.name}" was saved as ${values.status}.`,
        type: "success",
      })
      setValues(initialValues)
      setImages([])
      setErrors({})
    } catch {
      toast.add({
        title: "Couldn't create product",
        description: "The server is unreachable. Please try again.",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Add a new product
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Fill in the details - save it as a draft and publish when it&apos;s ready.
          </p>
        </div>
        <Link
          href="/dashboard/seller"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit rounded-full")}
        >
          <ArrowLeft className="size-3.5" />
          Back to overview
        </Link>
      </section>

      <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-[1fr_340px]" noValidate>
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
              <Label htmlFor="description">Description</Label>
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
                  className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
                >
                  <NativeSelectOption value="">Select a category</NativeSelectOption>
                  {categories.map((category) => (
                    <NativeSelectOption key={category.slug} value={category.name}>
                      {category.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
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

            <div>
              <Label htmlFor="sku">SKU (optional)</Label>
              <Input
                id="sku"
                value={values.sku}
                onChange={(event) => update("sku", event.target.value)}
                placeholder="PM-AUR-001"
                className="mt-1.5 h-10 rounded-xl sm:max-w-xs"
              />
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

          <FormSection title="Publishing">
            <div>
              <Label htmlFor="status">Product status</Label>
              <NativeSelect
                id="status"
                value={values.status}
                onChange={(event) => update("status", event.target.value as FormValues["status"])}
                className="mt-1.5 w-full [&>select]:h-10 [&>select]:rounded-xl"
              >
                <NativeSelectOption value="draft">Draft - only you can see it</NativeSelectOption>
                <NativeSelectOption value="published">Published - live in the store</NativeSelectOption>
              </NativeSelect>
            </div>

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
    </div>
  )
}
