import { MongoClient, type Db } from "mongodb"

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

function extractDbName(uri: string): string | undefined {
  // Matches mongodb://host/db or mongodb+srv://host/db
  const m = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i)
  if (m && m[1]) {
    try {
      return decodeURIComponent(m[1])
    } catch {
      return m[1]
    }
  }
  return undefined
}

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/adaptive-learning"
  const dbName = process.env.MONGODB_DB || extractDbName(uri) || "adaptive-learning"

  const client = new MongoClient(uri)
  await client.connect()

  const db = client.db(dbName)

  cachedClient = client
  cachedDb = db

  return { client, db }
}

export async function closeDatabase() {
  if (cachedClient) {
    await cachedClient.close()
    cachedClient = null
    cachedDb = null
  }
}

export async function getDatabase() {
  const { db } = await connectToDatabase()
  return db
}
