import { MongoClient } from "mongodb"
import { connection } from "next/server"

// Temporary diagnostic route. Remove after verifying production connectivity.
// Never returns or logs DB_URI or any other secret.
export async function GET() {
  await connection()

  const startedAt = Date.now()
  const uri = process.env.DB_URI
  const dbName = process.env.DB_NAME || "PIXELMART"

  if (!uri) {
    return Response.json(
      {
        ok: false,
        errorName: "MissingEnvironmentVariable",
        errorMessage: "DB_URI is not set",
        timeMs: Date.now() - startedAt,
      },
      { status: 500 }
    )
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 1,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 10000,
  })

  try {
    await client.connect()
    await client.db(dbName).command({ ping: 1 })
    return Response.json({
      ok: true,
      errorName: null,
      errorMessage: null,
      timeMs: Date.now() - startedAt,
    })
  } catch (error) {
    const err = error as { name?: unknown; message?: unknown }
    return Response.json(
      {
        ok: false,
        errorName: typeof err?.name === "string" ? err.name : "Error",
        errorMessage: typeof err?.message === "string" ? err.message : "Unknown error",
        timeMs: Date.now() - startedAt,
      },
      { status: 500 }
    )
  } finally {
    await client.close().catch(() => {})
  }
}
