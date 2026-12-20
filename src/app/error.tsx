"use client"

import { useEffect } from "react"

import Link from "next/link"

import { RotateCcw, ShieldAlert } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** App-wide error boundary for routes outside the storefront group. */
export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border border-destructive/25 bg-destructive/5 px-6 py-12 text-center">
        <ShieldAlert className="size-8 text-destructive" />
        <h1 className="font-heading text-xl font-semibold text-ink">
          Something went wrong
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load this page. Please try again.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button onClick={reset} className="rounded-full">
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
