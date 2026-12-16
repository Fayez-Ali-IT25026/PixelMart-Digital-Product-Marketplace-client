import type { LucideIcon } from "lucide-react"

/**
 * Temporary empty state so the dashboard shell has something to render.
 * Each page gets its real content in the next steps.
 */
export function DashboardPlaceholder({
  title,
  description,
  icon: Icon,
}: {
  title: string
  description: string
  icon: LucideIcon
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <h1 className="mt-5 font-heading text-xl font-semibold tracking-tight text-ink">
        {title}
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  )
}
