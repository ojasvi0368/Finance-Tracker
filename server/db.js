import mongoose from "mongoose";

// Serverless functions start and stop often, so the connection is cached and reused.
const cache = globalThis.__mongo || (globalThis.__mongo = { conn: null, promise: null });

export async function connectDB() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    const err = new Error("Server is missing MONGODB_URI or JWT_SECRET. Check your .env file or Vercel environment variables.");
    err.status = 500;
    err.expose = true;
    throw err;
  }
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGODB_URI, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .catch((e) => { cache.promise = null; throw e; });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
