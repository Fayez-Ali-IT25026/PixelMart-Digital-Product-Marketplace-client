import { ObjectId } from "mongodb"

import { db } from "@/lib/db"
import { isPublicRole } from "@/lib/auth/roles"
import { getSession } from "@/lib/auth/session"

/**
 * One-time role choice after registration: buyer -> seller.
 * The role is validated here on the server; "admin" is never accepted,
 * and a role that is already set can never be changed through this route.
 */
export async function POST(request: Request) {
  const session = await getSession(request.headers)
  if (!session) {
    return Response.json({ error: "Please sign in first." }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const role = body?.role
  if (!isPublicRole(role)) {
    return Response.json(
      { error: "Invalid role. Choose buyer or seller." },
      { status: 400 }
    )
  }

  const users = db.collection("user")
  const current = await users.findOne({ _id: new ObjectId(session.user.id) })

  if (!current) {
    return Response.json({ error: "User not found." }, { status: 404 })
  }

  if (current.role !== "buyer") {
    return Response.json(
      { error: "Your role has already been set and can't be changed here." },
      { status: 409 }
    )
  }

  await users.updateOne({ _id: current._id }, { $set: { role } })

  return Response.json({ role })
}
