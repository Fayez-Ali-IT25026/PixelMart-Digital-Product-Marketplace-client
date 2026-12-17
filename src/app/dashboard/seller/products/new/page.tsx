"use client"

import Link from "next/link"

import { ArrowLeft } from "lucide-react"

import { ProductForm, defaultFormValues } from "@/components/dashboard/seller/product-form"
import { buttonVariants } from "@/components/ui/button"
import { API_URL, getAuthToken } from "@/lib/api"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

export default function AddProductPage() {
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

      <ProductForm
        initialValues={defaultFormValues}
        initialImages={[]}
        onSubmit={async (payload) => {
          const token = await getAuthToken()
          if (!token) {
            toast.add({
              title: "Session expired",
              description: "Please sign in again to add products.",
              type: "error",
            })
            return false
          }

          const response = await fetch(`${API_URL}/products`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          })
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

          toast.add({
            title: "Product created",
            description: `"${payload.name}" was saved.`,
            type: "success",
          })
          return true
        }}
      />
    </div>
  )
}
