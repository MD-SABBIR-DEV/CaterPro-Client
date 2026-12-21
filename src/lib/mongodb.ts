import { MongoClient, type Db } from "mongodb";

/**
 * Cached MongoClient for BetterAuth's adapter and server-side scripts.
 * The promise is cached on globalThis so Next.js hot reloads and
 * serverless invocations reuse one connection pool.
 */
const globalCache = globalThis as typeof globalThis & {
  __caterproMongoClient?: Promise<MongoClient>;
};

function connectionString(): string {
  const uri = process.env.MONGODB_URI;
  if (uri) return uri;
  // Build must not crash before Sabbir fills .env.local; requests will
  // fail honestly against this placeholder until the real URI is set.
  console.warn(
    "[auth] MONGODB_URI is not set — set it in .env.local (see .env.example).",
  );
  return "mongodb://127.0.0.1:27017/caterpro";
}

export function getMongoClient(): Promise<MongoClient> {
  if (!globalCache.__caterproMongoClient) {
    const client = new MongoClient(connectionString(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalCache.__caterproMongoClient = client.connect().catch((error) => {
      // A failed connect must not poison the cache forever.
      globalCache.__caterproMongoClient = undefined;
      throw error;
    });
  }
  return globalCache.__caterproMongoClient;
}

/** Db handle without awaiting connect (driver connects lazily). */
export function getDbSync(): Db {
  return new MongoClient(connectionString()).db();
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db();
}
