import type { ReactNode } from "react"

import { ChartNoAxesColumn } from "lucide-react"

import { cn } from "@/lib/utils"

type ChartPanelProps = {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

/** Card shell shared by every admin chart. */
export function ChartPanel({
  title,
  description,
  action,
  children,
  className,
}: ChartPanelProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        "flex flex-col rounded-2xl border border-border/70 bg-card p-5 sm:p-6",
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </header>
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </section>
  )
}

/** Honest placeholder shown until the admin API provides real data. */
export function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-64 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center sm:h-72">
      <ChartNoAxesColumn className="size-5 text-muted-foreground/60" />
      <p className="text-sm font-medium text-ink/70">No data yet</p>
      <p className="max-w-64 text-xs leading-relaxed text-muted-foreground">
        {message}
      </p>
    </div>
  )
}
