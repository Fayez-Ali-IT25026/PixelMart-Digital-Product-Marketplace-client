/** Digital file formats a product can deliver (mirrors the API enum). */
export const PRODUCT_FILE_TYPES = [
  "PDF",
  "ZIP",
  "MP4",
  "MP3",
  "PNG",
  "JPG",
  "Other",
] as const

export type ProductFileType = (typeof PRODUCT_FILE_TYPES)[number]
