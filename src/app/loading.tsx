/**
 * Global route-transition fallback. The product-specific loading page under
 * products/[id] stays in place and takes precedence for that segment.
 */
export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6">
      <span
        aria-hidden
        className="grid size-12 animate-pulse grid-cols-2 gap-1 rounded-2xl bg-ink p-2.5"
      >
        <span className="rounded-[3px] bg-paper" />
        <span className="rounded-[3px] bg-brand" />
        <span className="rounded-[3px] bg-paper" />
        <span className="rounded-[3px] bg-paper/30" />
      </span>

      <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
        Loading PIXELMART…
      </p>

      <span aria-hidden className="h-1 w-40 overflow-hidden rounded-full bg-muted">
        <span className="block h-full w-1/2 animate-pulse rounded-full bg-brand" />
      </span>
    </div>
  )
}
