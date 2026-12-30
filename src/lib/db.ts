import { MongoClient, type Db } from "mongodb"

const connectionString = process.env.DB_URI

if (!connectionString) {
  throw new Error("DB_URI is not set - the MongoDB connection string is required")
}

const uri: string = connectionString

// DB_NAME lets tests/deployments point at an isolated database.
const dbName = process.env.DB_NAME || "PIXELMART"

// Many Vercel instances connect at once - keep each pool small so the Atlas
// connection limit isn't exhausted, and fail fast instead of hanging for 30s.
const clientOptions = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 10000,
}

type MongoState = {
  client: MongoClient
  db: Db
}

type MongoGlobal = typeof globalThis & {
  __pixelmartMongo?: MongoState | null
}

const globalForMongo = globalThis as MongoGlobal

// Once a client's topology is closed it can never be used again (mongodb v7),
// so these errors must invalidate the cached client instead of being retried
// against the same dead instance for the rest of the serverless process.
const DEAD_CLIENT_ERRORS = new Set([
  "MongoTopologyClosedError",
  "MongoClientClosedError",
  "MongoServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoPoolClearedError",
])

function isDeadClientError(error: unknown): boolean {
  const name = (error as { name?: unknown } | null)?.name
  return typeof name === "string" && DEAD_CLIENT_ERRORS.has(name)
}

function dropState(state: MongoState) {
  if (globalForMongo.__pixelmartMongo === state) {
    globalForMongo.__pixelmartMongo = null
  }
  // Best effort - the client may already be closed.
  state.client.close().catch(() => {})
}

function createState(): MongoState {
  const client = new MongoClient(uri, clientOptions)
  const state: MongoState = { client, db: client.db(dbName) }

  // A failed initial connect or idle shutdown closes the topology; drop our
  // reference so the next request creates a fresh client.
  client.on("topologyClosed", () => {
    if (globalForMongo.__pixelmartMongo === state) {
      globalForMongo.__pixelmartMongo = null
    }
  })

  globalForMongo.__pixelmartMongo = state
  return state
}

function getState(): MongoState {
  return globalForMongo.__pixelmartMongo ?? createState()
}

function isCursorLike(value: unknown): value is object {
  if (!value || typeof value !== "object") return false
  const candidate = value as { toArray?: unknown; next?: unknown }
  return typeof candidate.toArray === "function" || typeof candidate.next === "function"
}

function trackResult(state: MongoState, result: unknown): unknown {
  if (result && typeof (result as { then?: unknown }).then === "function") {
    return Promise.resolve(result).catch((error: unknown) => {
      if (isDeadClientError(error)) dropState(state)
      throw error
    })
  }
  if (isCursorLike(result)) return wrapMethods(state, result)
  return result
}

function wrapMethods<T extends object>(state: MongoState, target: T): T {
  return new Proxy(target, {
    get(obj, prop) {
      const value = Reflect.get(obj, prop, obj)
      if (typeof value !== "function") return value
      return (...args: unknown[]) => {
        try {
          return trackResult(state, Reflect.apply(value, obj, args))
        } catch (error) {
          if (isDeadClientError(error)) dropState(state)
          throw error
        }
      }
    },
  })
}

/**
 * Live proxy around the current MongoClient. Better Auth's MongoDB adapter
 * captures the client/db objects at setup, so a proxy is what lets the adapter
 * transparently pick up a replacement client after a connection failure.
 */
export const mongoClient = new Proxy({} as MongoClient, {
  get(_target, prop) {
    const state = getState()
    const value = Reflect.get(state.client, prop, state.client)
    if (typeof value !== "function") return value
    return (...args: unknown[]) => {
      try {
        return trackResult(state, Reflect.apply(value, state.client, args))
      } catch (error) {
        if (isDeadClientError(error)) dropState(state)
        throw error
      }
    }
  },
})

/** Live proxy around the current database handle. */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const state = getState()
    const value = Reflect.get(state.db, prop, state.db)
    if (typeof value !== "function") return value
    return (...args: unknown[]) => {
      try {
        const result = Reflect.apply(value, state.db, args)
        // Collections get their own proxy so method failures also invalidate
        // the cached client.
        if (prop === "collection" && result && typeof result === "object") {
          return wrapMethods(state, result)
        }
        return trackResult(state, result)
      } catch (error) {
        if (isDeadClientError(error)) dropState(state)
        throw error
      }
    }
  },
})
