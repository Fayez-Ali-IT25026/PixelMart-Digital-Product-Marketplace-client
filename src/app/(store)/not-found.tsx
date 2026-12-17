import Link from "next/link"

import { PackageSearch } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function StoreNotFound() {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <PackageSearch className="size-10 text-muted-foreground/60" />
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The product may have been removed, archived, or is still waiting for
          approval.
        </p>
        <Link
          href="/products"
          className={buttonVariants({ className: "mt-2 rounded-full" })}
        >
          Explore products
        </Link>
      </div>
    </main>
  )
}
