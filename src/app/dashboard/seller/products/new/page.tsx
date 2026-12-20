"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { ArrowLeft } from "lucide-react"

import { ProductForm, defaultFormValues } from "@/components/features/seller/product-form"
import { buttonVariants } from "@/components/ui/button"
import { authFetch } from "@/lib/api/client"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

export default function AddProductPage() {
  const router = useRouter()

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Add a new product
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Fill in the details - an admin reviews your product before it goes live.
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

      <ProductForm
        initialValues={defaultFormValues}
        initialImages={[]}
        onSubmit={async (payload, file) => {
          let response: Response
          try {
            response = await authFetch("/products", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(payload),
            })
          } catch {
            toast.add({
              title: "Session expired",
              description: "Please sign in again to add products.",
              type: "error",
            })
            return false
          }

          const data = await response.json().catch(() => null)

          if (!response.ok) {
            toast.add({
              title: "Couldn't create product",
              description:
                data?.errors?.[0]?.message ?? data?.message ?? "Please try again.",
              type: "error",
            })
            return false
          }

          const productId = data?.data?._id as string | undefined

          // The private file is uploaded only after the product exists, so the
          // backend can verify ownership before storing anything.
          if (file && productId) {
            const body = new FormData()
            body.append("file", file)

            const uploadResponse = await authFetch(`/products/${productId}/file`, {
              method: "POST",
              body,
            })

            if (!uploadResponse.ok) {
              const uploadData = await uploadResponse.json().catch(() => null)
              toast.add({
                title: "Product created, but the file upload failed",
                description:
                  uploadData?.message ??
                  "Open the product from My Products to upload the file again.",
                type: "error",
              })
              router.push("/dashboard/seller/products")
              return false
            }
          }

          toast.add({
            title: "Product created",
            description: `"${payload.name}" was submitted for review.`,
            type: "success",
          })
          // Back to the list so the new pending product is visible.
          router.push("/dashboard/seller/products")
          return true
        }}
      />
    </div>
  )
}
