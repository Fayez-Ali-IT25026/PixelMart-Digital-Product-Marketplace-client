export { cn } from "cn"

/** Formats an amount in Bangladeshi Taka, e.g. 29900 -> "Tk 29,900". */
export function formatPrice(value: number) {
  return `Tk ${value.toLocaleString("en-US")}`
}

/** "Ayesha Rahman" -> "AR". Falls back to the PIXELMART initials. */
export function getInitials(name?: string | null) {
  if (!name) return "PM"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}
