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

/** Mirrors the backend limits for private digital files. */
export const MAX_PRODUCT_FILE_BYTES = 50 * 1024 * 1024

export const PRODUCT_FILE_EXTENSIONS = [
  "pdf",
  "zip",
  "mp4",
  "mp3",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "txt",
  "md",
  "csv",
  "json",
  "epub",
]
