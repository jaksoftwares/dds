import { Pool } from "pg";

/** Clears throttle counters so repeated test runs from one address are not blocked. */
export async function clearRateLimits(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    await pool.query("delete from rate_limits");
  } finally {
    await pool.end();
  }
}
