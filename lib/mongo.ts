import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoPromise?: Promise<MongoClient>;
};

export function mongoUri() {
  return process.env.MONGODB_URI ?? "";
}

export async function getMongoClient() {
  const uri = mongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it in .env.local and on Vercel.");
  }
  if (globalForMongo._mongoClient) return globalForMongo._mongoClient;
  if (!globalForMongo._mongoPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
    });
    globalForMongo._mongoPromise = client.connect().then((c) => {
      globalForMongo._mongoClient = c;
      return c;
    });
  }
  return globalForMongo._mongoPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || "schoolshield");
}

export async function closeMongo() {
  const client = globalForMongo._mongoClient;
  if (client) {
    await client.close();
    globalForMongo._mongoClient = undefined;
    globalForMongo._mongoPromise = undefined;
  }
}
