import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

type StarRatingProps = {
  rating: number
  size?: "sm" | "md"
  className?: string
}

export function StarRating({ rating, size = "sm", className }: StarRatingProps) {
  const percent = Math.min(100, Math.max(0, (rating / 5) * 100))
  const starClass = size === "md" ? "size-4" : "size-3.5"
  const stars = Array.from({ length: 5 }, (_, i) => (
    <Star key={i} className={cn("shrink-0", starClass)} fill="currentColor" strokeWidth={0} />
  ))

  return (
    <span
      className={cn("relative inline-flex shrink-0", className)}
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      <span className="flex gap-0.5 text-muted-foreground/25">{stars}</span>
      <span
        className="absolute inset-0 flex gap-0.5 overflow-hidden text-amber-500"
        style={{ width: `${percent}%` }}
        aria-hidden
      >
        {stars}
      </span>
    </span>
  )
}
