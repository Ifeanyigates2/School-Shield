import dns from "node:dns";
import { MongoClient, type Db } from "mongodb";

// Atlas SRV often returns IPv6 first; that handshake commonly fails with
// "tlsv1 alert internal error" (SSL alert 80) on macOS and some ISPs.
dns.setDefaultResultOrder("ipv4first");

const globalForMongo = globalThis as unknown as {
  _schoolshieldMongoClient?: MongoClient;
  _schoolshieldMongoPromise?: Promise<MongoClient>;
};

export function mongoUri() {
  return process.env.MONGODB_URI ?? "";
}

export function friendlyMongoError(err: unknown) {
  const raw = err instanceof Error ? `${err.message}\n${err.cause ?? ""}` : String(err);
  if (/MONGODB_URI is not set/i.test(raw)) {
    return "MONGODB_URI is not set. Add your Atlas connection string in .env.local and on Vercel.";
  }
  if (/SSL alert number 80|tlsv1 alert internal error|ECONNRESET|ETIMEOUT|ENOTFOUND|querySrv|server selection/i.test(raw)) {
    return "Could not complete a secure connection to MongoDB Atlas. In Atlas go to Network Access and allow your current IP (or 0.0.0.0/0 for development), then restart the app.";
  }
  if (/authentication failed|bad auth|scram/i.test(raw)) {
    return "MongoDB username or password is wrong. Check the database user in Atlas.";
  }
  return "MongoDB connection failed. Check MONGODB_URI and Atlas Network Access.";
}

function withTls(uri: string) {
  if (!uri.includes("mongodb+srv://") && !uri.includes("mongodb://")) return uri;
  const hasQuery = uri.includes("?");
  if (/[?&]tls=/i.test(uri)) return uri;
  return `${uri}${hasQuery ? "&" : "?"}tls=true`;
}

export async function getMongoClient() {
  const uri = mongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it in .env.local and on Vercel.");
  }
  if (globalForMongo._schoolshieldMongoClient) return globalForMongo._schoolshieldMongoClient;
  if (!globalForMongo._schoolshieldMongoPromise) {
    const client = new MongoClient(withTls(uri), {
      maxPoolSize: 10,
      tls: true,
      connectTimeoutMS: 20000,
      serverSelectionTimeoutMS: 20000,
    });
    globalForMongo._schoolshieldMongoPromise = client.connect().then(
      (c) => {
        globalForMongo._schoolshieldMongoClient = c;
        return c;
      },
      (err) => {
        globalForMongo._schoolshieldMongoPromise = undefined;
        globalForMongo._schoolshieldMongoClient = undefined;
        throw err;
      },
    );
  }
  return globalForMongo._schoolshieldMongoPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || "schoolshield");
}

export async function closeMongo() {
  const client = globalForMongo._schoolshieldMongoClient;
  if (client) {
    await client.close();
    globalForMongo._schoolshieldMongoClient = undefined;
    globalForMongo._schoolshieldMongoPromise = undefined;
  }
}
