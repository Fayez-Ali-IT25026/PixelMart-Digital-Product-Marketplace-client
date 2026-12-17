export { cn } from "cn"

/** Formats an amount in Bangladeshi Taka, e.g. 29900 -> "Tk 29,900". */
export function formatPrice(value: number) {
  return `Tk ${value.toLocaleString("en-US")}`
}

/** Formats a date as "Jan 5, 2026"; an em dash when missing or invalid. */
export function formatDate(value?: string | Date | null) {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

/** 1572864 -> "1.5 MB"; missing or zero -> an em dash. */
export function formatFileSize(bytes?: number | null) {
  if (!bytes || bytes <= 0) return "—"
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`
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
