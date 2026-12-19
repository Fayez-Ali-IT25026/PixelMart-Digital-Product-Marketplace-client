"use client"

import { useEffect, useState } from "react"

import { ShieldAlert } from "lucide-react"

import { ApplicationForm } from "@/components/features/seller-application/application-form"
import { ApplicationStatusCard } from "@/components/features/seller-application/application-status-card"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiSellerApplication } from "@/lib/api/client"
import { fetchMySellerApplication } from "@/lib/api/seller-applications"

/**
 * Shared seller-application flow: current status, plus the form when there is
 * no pending/approved application. Used by the buyer dashboard and the public
 * Become a Seller page.
 */
export function SellerApplicationPanel() {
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

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  // No application yet, or a rejected one that can be renewed.
  const canApply = !application || application.status === "rejected"

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        {error}
      </div>
    )
  }

  return (
    <>
      {application ? <ApplicationStatusCard application={application} /> : null}
      {canApply ? (
        <ApplicationForm onSubmitted={() => setRefreshKey((key) => key + 1)} />
      ) : null}
    </>
  )
}
