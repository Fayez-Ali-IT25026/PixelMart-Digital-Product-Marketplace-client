"use client"

import { useEffect, useState } from "react"

import { ShieldAlert } from "lucide-react"

import { ApplicationForm } from "@/components/features/seller-application/application-form"
import { ApplicationStatusCard } from "@/components/features/seller-application/application-status-card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchMySellerApplication } from "@/lib/api/seller-applications"
import type { ApiSellerApplication } from "@/lib/api/client"

export default function BecomeSellerPage() {
  const [application, setApplication] = useState<ApiSellerApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchMySellerApplication()
        if (!cancelled) setApplication(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load your application status."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  // No application yet, or a rejected one that can be renewed.
  const canApply = !application || application.status === "rejected"

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Become a seller
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Apply to open your store on PIXELMART. Track your application status here.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      ) : (
        <>
          {application ? <ApplicationStatusCard application={application} /> : null}
          {canApply ? (
            <ApplicationForm onSubmitted={() => setRefreshKey((key) => key + 1)} />
          ) : null}
        </>
      )}
    </div>
  )
}
