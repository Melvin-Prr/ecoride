import { MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/**
 * Return a shared, connected MongoClient.
 *
 * The connection is opened on first use rather than when the module is imported,
 * so `next build` works without MONGODB_URI and a missing variable only affects
 * the features that use MongoDB (logs and notifications).
 * The promise is cached on globalThis so that dev hot reloads and warm serverless
 * invocations reuse the same connection.
 */
export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(new Error("MONGODB_URI is not set. Add it to your environment variables."));
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    globalThis._mongoClientPromise = client.connect().catch((error) => {
      // Do not cache a failed connection: retry on the next call.
      globalThis._mongoClientPromise = undefined;
      throw error;
    });
  }

  return globalThis._mongoClientPromise;
}
