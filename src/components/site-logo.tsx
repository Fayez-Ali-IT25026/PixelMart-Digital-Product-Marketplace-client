import { cn } from "@/lib/utils"

type SiteLogoProps = {
  /** Use on dark surfaces such as the footer. */
  inverse?: boolean
  className?: string
}

export function SiteLogo({ inverse = false, className }: SiteLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-9 shrink-0 grid-cols-2 gap-[3px] rounded-[10px] p-[7px]",
          inverse ? "bg-paper" : "bg-ink"
        )}
        aria-hidden
      >
        <span className={cn("rounded-[2px]", inverse ? "bg-ink" : "bg-paper")} />
        <span className="rounded-[2px] bg-brand" />
        <span className={cn("rounded-[2px]", inverse ? "bg-ink" : "bg-paper")} />
        <span className={cn("rounded-[2px]", inverse ? "bg-ink/30" : "bg-paper/30")} />
      </span>
      <span
        className={cn(
          "text-[17px] font-semibold tracking-[0.04em]",
          inverse ? "text-paper" : "text-ink"
        )}
      >
        PIXELMART
      </span>
    </span>
  )
}
