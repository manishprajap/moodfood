import { createPool, type Pool } from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";

type DatabaseGlobal = typeof globalThis & {
  moodFoodPool?: Pool;
};

const globalForDb = globalThis as DatabaseGlobal;

function getPool(): Pool {
  // Reuse existing pool
  if (globalForDb.moodFoodPool) {
    return globalForDb.moodFoodPool;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
const pool = createPool({
  uri: connectionString,
  waitForConnections: true,
  connectionLimit: 1,
  maxIdle: 1,
  idleTimeout: 60000,
  queueLimit: 100,
});

  // Log only newly created MySQL connections
  pool.on("connection", () => {
    if (process.env.NODE_ENV !== "production") {
      console.log("[DB] New MySQL connection created");
    }
  });

  // Save globally to prevent duplicate pools
  globalForDb.moodFoodPool = pool;

  if (process.env.NODE_ENV !== "production") {
    console.log("[DB] MySQL pool initialized");
  }

  return pool;
}

// Export database instance
export function getDb() {
  return drizzle(getPool(), {
    schema,
    mode: "default",
  });
}

// Close pool when explicitly required
export async function closeDb(): Promise<void> {
  const pool = globalForDb.moodFoodPool;

  if (!pool) {
    return;
  }

  await pool.end();

  delete globalForDb.moodFoodPool;

  console.log("[DB] MySQL pool closed");
}