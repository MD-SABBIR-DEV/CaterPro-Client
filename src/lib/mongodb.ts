// One shared MongoClient prevents Vercel from accumulating pools and closing
// the MongoDB topology during authentication.
import { MongoClient, type Db } from "mongodb";

/**
 * Cache both the client and its connection promise on globalThis so Next.js
 * hot reloads and serverless invocations reuse one connection pool.
 */
const globalCache = globalThis as typeof globalThis & {
  __caterproMongoClientInstance?: MongoClient;
  __caterproMongoClientPromise?: Promise<MongoClient>;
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

function getMongoClientInstance(): MongoClient {
  if (!globalCache.__caterproMongoClientInstance) {
    globalCache.__caterproMongoClientInstance = new MongoClient(
      connectionString(),
      {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      },
    );
  }
  return globalCache.__caterproMongoClientInstance;
}

export function getMongoClient(): Promise<MongoClient> {
  if (!globalCache.__caterproMongoClientPromise) {
    const client = getMongoClientInstance();

    const connectionPromise = client.connect().catch((error) => {
      if (globalCache.__caterproMongoClientPromise === connectionPromise) {
        globalCache.__caterproMongoClientPromise = undefined;
        globalCache.__caterproMongoClientInstance = undefined;
      }
      throw error;
    });
    globalCache.__caterproMongoClientPromise = connectionPromise;
  }
  return globalCache.__caterproMongoClientPromise;
}

/** Db handle without awaiting connect for BetterAuth's synchronous adapter setup. */
export function getDbSync(): Db {
  const client = getMongoClientInstance();
  getMongoClient().catch(() => {});
  return client.db();
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db();
}
