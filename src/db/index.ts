import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __dovepeakPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  return new Pool({ connectionString, max: 10 });
}

// Reuse one pool across hot reloads in development.
const pool = globalThis.__dovepeakPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalThis.__dovepeakPool = pool;
}

export const db = drizzle(pool, { schema });
export { schema };
