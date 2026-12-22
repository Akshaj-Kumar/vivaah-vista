import mongoose from "mongoose";
import { env } from "./env";

let memoryServer: { stop: () => Promise<boolean>; getUri: () => string } | null = null;
let isUsingInMemory = false;

export function getDbMode(): "atlas" | "in-memory" {
  return isUsingInMemory ? "in-memory" : "atlas";
}

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  if (env.mongoUri) {
    await mongoose.connect(env.mongoUri, { dbName: "artisora" });
    isUsingInMemory = false;
    console.log("[DB] Connected to MongoDB Atlas (db: artisora)");
    return;
  }

  if (env.nodeEnv === "production" && !env.enableMemoryDb) {
    throw new Error("MONGODB_URI is required in production.");
  }

  if (env.enableMemoryDb || env.nodeEnv !== "production") {
    // eslint-disable-next-line no-eval
    const { MongoMemoryServer } = eval("require")("mongodb-memory-server") as typeof import("mongodb-memory-server");
    const ms = await MongoMemoryServer.create();
    memoryServer = ms;
    const uri = ms.getUri();
    await mongoose.connect(uri, { dbName: "artisora" });
    isUsingInMemory = true;
    console.warn("[DB] MONGODB_URI not set. Running with local development MongoMemoryServer.");
    return;
  }

  throw new Error("No database connection string provided.");
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
