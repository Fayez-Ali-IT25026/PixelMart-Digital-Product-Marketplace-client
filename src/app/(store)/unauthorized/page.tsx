import type { Metadata } from "next"
import Link from "next/link"

import { LockKeyhole } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Unauthorized - PIXELMART",
  description: "You don't have access to this page.",
}

export default function UnauthorizedPage() {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <LockKeyhole className="size-6" />
        </span>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-ink">
          Unauthorized
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You don&apos;t have permission to view this page. If you think this is a
          mistake, sign in with the right account or head back to the store.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link href="/" className={cn(buttonVariants({ className: "rounded-full" }))}>
            Back to home
          </Link>
          <Link
            href="/signin"
            className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
          >
            Sign in
          </Link>
          <Link
            href="/dashboard/buyer"
            className={cn(buttonVariants({ variant: "ghost", className: "rounded-full" }))}
          >
            My dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}
