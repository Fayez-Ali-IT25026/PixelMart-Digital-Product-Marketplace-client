"use client"

import { useEffect, useState } from "react"

import { ExternalLink, Loader2 } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/features/admin/sellers/application-status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchSellerApplication } from "@/lib/api/admin-sellers"
import type { ApiSellerApplication } from "@/lib/api/client"
import { formatDate, getInitials } from "@/lib/utils"

type SellerApplicationDetailsDialogProps = {
  applicationId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-ink">{value}</dd>
    </div>
  )
}

export function SellerApplicationDetailsDialog({
  applicationId,
  open,
  onOpenChange,
}: SellerApplicationDetailsDialogProps) {
  const [application, setApplication] = useState<ApiSellerApplication | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !applicationId) return
    const id = applicationId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setApplication(null)

      try {
        const data = await fetchSellerApplication(id)
        if (!cancelled) setApplication(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load the application")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [open, applicationId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            Seller application
          </DialogTitle>
          <DialogDescription>
            Review the submitted details before approving or rejecting.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading application…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : application ? (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                <AvatarFallback className="bg-ink text-xs font-semibold text-paper">
                  {getInitials(application.applicantName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {application.applicantName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {application.applicantEmail}
                </p>
              </div>
              <span className="ml-auto">
                <ApplicationStatusBadge status={application.status} />
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Submitted" value={formatDate(application.submittedAt)} />
              <Detail
                label="Reviewed"
                value={
                  application.reviewedAt
                    ? `${formatDate(application.reviewedAt)}${application.reviewedByName ? ` · ${application.reviewedByName}` : ""}`
                    : "Not reviewed yet"
                }
              />
              <Detail label="User ID" value={<span className="font-mono text-[11px] break-all">{application.userId}</span>} />
              <Detail label="Application ID" value={<span className="font-mono text-[11px] break-all">{application.id}</span>} />
            </dl>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Submitted information
              </h3>
              <dl className="mt-3 grid gap-3">
                <Detail label="Business name" value={application.businessName} />
                <Detail
                  label="About the business"
                  value={
                    <span className="leading-relaxed whitespace-pre-line">
                      {application.businessDescription}
                    </span>
                  }
                />
                <div className="grid grid-cols-2 gap-4">
                  <Detail label="Phone" value={application.phone} />
                  <Detail
                    label="Website"
                    value={
                      application.website ? (
                        <a
                          href={application.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-brand underline-offset-4 hover:underline"
                        >
                          Visit <ExternalLink className="size-3" />
                        </a>
                      ) : (
                        "Not provided"
                      )
                    }
                  />
                </div>
                <Detail label="Address" value={application.address} />
              </dl>
            </div>

            {application.status === "rejected" && application.rejectionReason ? (
              <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                <h3 className="text-[10px] font-semibold tracking-[0.14em] text-destructive uppercase">
                  Rejection reason
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-destructive">
                  {application.rejectionReason}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
