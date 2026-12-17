import Link from "next/link"

import { BadgeCheck, Clock3, ShieldX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { ApiSellerApplication } from "@/lib/api/client"
import { cn, formatDate } from "@/lib/utils"

/** Current application state shown to the applicant. */
export function ApplicationStatusCard({
  application,
}: {
  application: ApiSellerApplication
}) {
  if (application.status === "approved") {
    return (
      <section className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
          <BadgeCheck className="size-5" />
        </span>
        <div>
          <h2 className="font-heading text-base font-semibold text-ink">
            You&apos;re an approved seller
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your store was approved on {formatDate(application.reviewedAt)}. You can
            now list and manage products.
          </p>
          <Link
            href="/dashboard/seller"
            className={cn(buttonVariants({ size: "sm" }), "mt-3 rounded-full")}
          >
            Open Seller Dashboard
          </Link>
        </div>
      </section>
    )
  }

  if (application.status === "rejected") {
    return (
      <section className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <ShieldX className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold text-ink">
              Application rejected
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Reviewed on {formatDate(application.reviewedAt)}.
            </p>
          </div>
        </div>

        {application.rejectionReason ? (
          <div className="mt-4 rounded-xl border border-destructive/20 bg-background/70 p-3">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-destructive uppercase">
              Reason
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {application.rejectionReason}
            </p>
          </div>
        ) : null}

        <p className="mt-3 text-xs text-muted-foreground">
          You can address the feedback and submit a new application below.
        </p>
      </section>
    )
  }

  return (
    <section className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
        <Clock3 className="size-5" />
      </span>
      <div>
        <h2 className="font-heading text-base font-semibold text-ink">
          Application under review
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submitted {formatDate(application.submittedAt)}. An admin will review your
          store details and decide soon.
        </p>
      </div>
    </section>
  )
}
