import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { db, schema } from "@/db";

export const SESSION_COOKIE = "dp_staff";

// Idle timeout: a session ends after 8 hours without activity.
const IDLE_MS = 8 * 60 * 60 * 1000;
// Only write to the database when the session is close to needing a refresh.
const REFRESH_THRESHOLD_MS = 15 * 60 * 1000;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type StaffSession = {
  sessionId: string;
  user: { id: string; email: string; name: string; role: string };
};

export async function createStaffSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + IDLE_MS);

  await db.insert(schema.staffSessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getStaffSession(): Promise<StaffSession | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await db
    .select({
      sessionId: schema.staffSessions.id,
      expiresAt: schema.staffSessions.expiresAt,
      user: {
        id: schema.staffUsers.id,
        email: schema.staffUsers.email,
        name: schema.staffUsers.name,
        role: schema.staffUsers.role,
      },
    })
    .from(schema.staffSessions)
    .innerJoin(schema.staffUsers, eq(schema.staffUsers.id, schema.staffSessions.userId))
    .where(
      and(
        eq(schema.staffSessions.tokenHash, hashToken(token)),
        gt(schema.staffSessions.expiresAt, new Date())
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  // Sliding idle timeout: extend the session when it is close to expiry.
  const remaining = row.expiresAt.getTime() - Date.now();
  if (remaining < IDLE_MS - REFRESH_THRESHOLD_MS) {
    const newExpiry = new Date(Date.now() + IDLE_MS);
    await db
      .update(schema.staffSessions)
      .set({ expiresAt: newExpiry })
      .where(eq(schema.staffSessions.id, row.sessionId));
  }

  return { sessionId: row.sessionId, user: row.user };
}

export async function requireStaff(): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/sign-in");
  return session;
}

export async function destroyStaffSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db
      .delete(schema.staffSessions)
      .where(eq(schema.staffSessions.tokenHash, hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}
