import { getSession } from "@/lib/auth/session"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

/**
 * Uploads a profile image to imgbb.
 * Requires a signed-in user and an IMGBB_API_KEY environment variable.
 */
export async function POST(request: Request) {
  const session = await getSession(request.headers)
  if (!session) {
    return Response.json({ error: "Please sign in first." }, { status: 401 })
  }

  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) {
    return Response.json(
      { error: "Image uploads aren't configured yet. Paste an image URL instead." },
      { status: 501 }
    )
  }

  const formData = await request.formData()
  const file = formData.get("image")

  if (!(file instanceof File)) {
    return Response.json({ error: "No image provided." }, { status: 400 })
  }
  if (!file.type.startsWith("image/")) {
    return Response.json({ error: "Only image files are allowed." }, { status: 400 })
  }
  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "Image must be smaller than 5 MB." }, { status: 400 })
  }

  const body = new FormData()
  body.append("image", Buffer.from(await file.arrayBuffer()).toString("base64"))

  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body,
    })
    const data = await response.json()

    if (!response.ok || !data?.success) {
      return Response.json(
        { error: "Upload failed. Please try again or paste an image URL." },
        { status: 502 }
      )
    }

    return Response.json({ url: data.data.url as string })
  } catch {
    return Response.json(
      { error: "Could not reach the image service. Try again later." },
      { status: 502 }
    )
  }
}
