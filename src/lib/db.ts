import { MongoClient } from "mongodb"

// Reuse a single connection across hot reloads in development.
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient }

export const mongoClient =
  globalForMongo.mongoClient ?? new MongoClient(process.env.DB_URI as string)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = mongoClient
}

export const db = mongoClient.db("PIXELMART")
