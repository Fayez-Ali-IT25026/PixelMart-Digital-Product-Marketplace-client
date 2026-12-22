import { MongoClient } from "mongodb"

const uri = process.env.DB_URI

if (!uri) {
  throw new Error("DB_URI is not set - the MongoDB connection string is required")
}

// Cache the client in every environment (not just development) so warm
// serverless instances and separate Next.js bundles share one pool.
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient }

export const mongoClient =
  globalForMongo.mongoClient ??
  new MongoClient(uri, {
    // Many Vercel instances connect at once - keep each pool small so the
    // Atlas connection limit isn't exhausted (which causes 30s timeouts).
    maxPoolSize: 10,
    minPoolSize: 0,
    // Fail fast instead of hanging for 30 seconds.
    serverSelectionTimeoutMS: 10000,
  })

globalForMongo.mongoClient = mongoClient

// DB_NAME lets tests/deployments point at an isolated database.
export const db = mongoClient.db(process.env.DB_NAME || "PIXELMART")
