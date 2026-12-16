export { cn } from "cn"

/** Formats an amount in Bangladeshi Taka, e.g. 29900 -> "Tk 29,900". */
export function formatPrice(value: number) {
  return `Tk ${value.toLocaleString("en-US")}`
}
