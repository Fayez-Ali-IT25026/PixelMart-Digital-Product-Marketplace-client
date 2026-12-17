import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

type ExplorePaginationProps = {
  page: number
  totalPages: number
  total: number
  limit: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export function ExplorePagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
}: ExplorePaginationProps) {
  return (
    <div className="mt-10 flex flex-col gap-3 border-t border-border/70 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span>
        {total} product{total === 1 ? "" : "s"} · Page {page} of {totalPages}
      </span>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs">
          Per page
          <NativeSelect
            value={String(limit)}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            aria-label="Products per page"
            className="[&>select]:h-9 [&>select]:rounded-full"
          >
            <NativeSelectOption value="12">12</NativeSelectOption>
            <NativeSelectOption value="24">24</NativeSelectOption>
            <NativeSelectOption value="48">48</NativeSelectOption>
          </NativeSelect>
        </label>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
