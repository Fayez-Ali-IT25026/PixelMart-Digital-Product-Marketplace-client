import Link from "next/link"

import { Plus } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function AddProductButton() {
  return (
    <Link
      href="/dashboard/seller/products/new"
      className={cn(
        buttonVariants(),
        "h-10 w-full rounded-full px-5 text-sm sm:w-auto"
      )}
    >
      <Plus className="size-4" />
      Add Product
    </Link>
  )
}
