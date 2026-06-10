import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Please define the MONGODB_URI environment variable.");
}

declare global {
  var __mongoClientPromise__: Promise<MongoClient> | undefined;
}

const client = new MongoClient(uri, {
  tls: true,
  serverSelectionTimeoutMS: 5000,
});
const clientPromise =
  global.__mongoClientPromise__ ?? (global.__mongoClientPromise__ = client.connect());

export async function getDatabase() {
  const connectedClient = await clientPromise;
  return connectedClient.db();
}
