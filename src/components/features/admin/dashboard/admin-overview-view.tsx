"use client"

import { useEffect, useState } from "react"

import { ShieldAlert } from "lucide-react"

import { AdminProfileSummary } from "@/components/features/admin/admin-profile-summary"
import { AdminStatCards } from "@/components/features/admin/admin-stat-cards"
import { CategoryDistributionChart } from "@/components/features/admin/charts/category-distribution-chart"
import { MonthlySalesRevenueChart } from "@/components/features/admin/charts/monthly-sales-revenue-chart"
import { UserRegistrationsChart } from "@/components/features/admin/charts/user-registrations-chart"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiAdminOverview } from "@/lib/admin/types"
import { fetchAdminOverview } from "@/lib/api/admin-dashboard"
import { authClient } from "@/lib/auth/auth-client"

export function AdminOverviewView() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  const [data, setData] = useState<ApiAdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const overview = await fetchAdminOverview()
        if (!cancelled) setData(overview)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load the admin overview."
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

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <AdminProfileSummary name={user?.name} email={user?.email} image={user?.image} />

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6].map((index) => (
              <Skeleton key={index} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      ) : data ? (
        <>
          <AdminStatCards stats={data.statistics} />
          <MonthlySalesRevenueChart data={data.monthlySalesRevenue} />
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <UserRegistrationsChart data={data.userRegistrations} />
            <CategoryDistributionChart data={data.categoryDistribution} />
          </div>
        </>
      ) : null}
    </div>
  )
}
