import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { createHash } from "node:crypto";
import { db } from "@/db";

/**
 * Fixed-window rate limit backed by Postgres.
 * Returns true when the request is allowed, false when the limit is reached.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const result = await db.execute<{ count: number }>(sql`
    INSERT INTO rate_limits (key, window_start, count)
    VALUES (${key}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      window_start = CASE
        WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
          THEN now() ELSE rate_limits.window_start END,
      count = CASE
        WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds})
          THEN 1 ELSE rate_limits.count + 1 END
    RETURNING count
  `);
  const count = Number(result.rows[0]?.count ?? 0);
  return count <= limit;
}

/**
 * Hashed client IP, so raw addresses are not stored.
 *
 * Trust order: X-Real-IP, which the reverse proxy sets from the connection,
 * then the last X-Forwarded-For entry (the one the proxy added). The first
 * entry is never used: a visitor can send any value there.
 */
export async function clientIpHash(): Promise<string> {
  const h = await headers();
  const real = h.get("x-real-ip")?.trim();
  const chain = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  const ip = real || chain[chain.length - 1] || "unknown";
  return createHash("sha256").update(ip).digest("hex");
}
