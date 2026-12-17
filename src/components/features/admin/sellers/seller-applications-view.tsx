"use client"

import { useEffect, useState } from "react"

import { RefreshCw, Search, ShieldAlert, Store } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/features/admin/sellers/application-status-badge"
import { ApproveApplicationDialog } from "@/components/features/admin/sellers/approve-application-dialog"
import { RejectApplicationDialog } from "@/components/features/admin/sellers/reject-application-dialog"
import { SellerApplicationDetailsDialog } from "@/components/features/admin/sellers/seller-application-details-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchSellerApplications } from "@/lib/api/admin-sellers"
import type {
  ApiSellerApplication,
  ApiSellerApplicationStatus,
  PaginationMeta,
} from "@/lib/api/client"
import { formatDate, getInitials } from "@/lib/utils"

const PAGE_LIMIT = 10

type StatusFilter = ApiSellerApplicationStatus | "all"

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

export function SellerApplicationsView() {
  const [applications, setApplications] = useState<ApiSellerApplication[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [approveTarget, setApproveTarget] = useState<ApiSellerApplication | null>(null)
  const [rejectTarget, setRejectTarget] = useState<ApiSellerApplication | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchSellerApplications({
          page,
          limit: PAGE_LIMIT,
          search,
          status,
        })
        if (cancelled) return

        // A filter change can leave us past the last page.
        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }

        setApplications(result.applications)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load seller applications. Please try again."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [page, search, status, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  const hasFilters = Boolean(search.trim()) || status !== "all"

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Seller Applications
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review applications and decide who can sell on PIXELMART.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={loading}
          className="w-fit rounded-full"
        >
          <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} />
          Refresh
        </Button>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by applicant name or email…"
            aria-label="Search seller applications"
            className="h-10 rounded-xl pl-10"
          />
        </div>

        <NativeSelect
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter)
            setPage(1)
          }}
          aria-label="Filter by application status"
          className="w-full sm:w-44 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="pending">Pending</NativeSelectOption>
          <NativeSelectOption value="approved">Approved</NativeSelectOption>
          <NativeSelectOption value="rejected">Rejected</NativeSelectOption>
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <Store className="size-6" />
          No seller applications found
          {hasFilters ? " - try adjusting your filters." : "."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submission date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((application) => {
                const pending = application.status === "pending"

                return (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                            {getInitials(application.applicantName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{application.applicantName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {application.applicantEmail}
                    </TableCell>
                    <TableCell>
                      <ApplicationStatusBadge status={application.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(application.submittedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailsId(application.id)}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          disabled={!pending}
                          onClick={() => setApproveTarget(application)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={!pending}
                          onClick={() => setRejectTarget(application)}
                        >
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} application
              {meta.total === 1 ? "" : "s"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(meta.totalPages, current + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <SellerApplicationDetailsDialog
        applicationId={detailsId}
        open={detailsId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsId(null)
        }}
      />

      <ApproveApplicationDialog
        application={approveTarget}
        open={approveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null)
        }}
        onChanged={refresh}
      />

      <RejectApplicationDialog
        application={rejectTarget}
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
        onChanged={refresh}
      />
    </div>
  )
}
