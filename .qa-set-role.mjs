// Temporary QA helper - deleted after use.
import fs from "node:fs"
import { MongoClient } from "mongodb"

const [email, role] = process.argv.slice(2)
const env = fs.readFileSync(".env", "utf8")
const uri = env.match(/^DB_URI=(.*)$/m)[1].trim()
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 6000 })

await client.connect()
const result = await client
  .db("PIXELMART")
  .collection("user")
  .updateOne({ email }, { $set: { role } })
console.log(`matched ${result.matchedCount}, modified ${result.modifiedCount} -> ${email}: ${role}`)
await client.close()
