import type { ReactNode } from "react"

import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const accents = {
  ink: "bg-ink/5 text-ink",
  brand: "bg-brand-soft text-brand",
  positive: "bg-emerald-500/10 text-emerald-600",
  warning: "bg-amber-500/10 text-amber-600",
  negative: "bg-destructive/10 text-destructive",
}

type StatCardProps = {
  label: string
  value: ReactNode
  icon: LucideIcon
  hint?: string
  accent?: keyof typeof accents
  className?: string
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = "ink",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-4 transition-shadow duration-300 hover:shadow-md hover:shadow-ink/5 sm:p-5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase sm:text-[11px]">
          {label}
        </p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-9",
            accents[accent]
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-4 font-heading text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]">
        {value}
      </div>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
