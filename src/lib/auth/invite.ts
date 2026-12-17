import { randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { hashToken } from "./session";

export const INVITE_TTL_MS = 24 * 60 * 60 * 1000;

/** Creates a one-time set-password link for a staff user. Returns the token (shown once, emailed). */
export async function issueInvite(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  // Earlier unused links for this person stop working.
  await db
    .delete(schema.staffInvites)
    .where(and(eq(schema.staffInvites.userId, userId), isNull(schema.staffInvites.usedAt)));
  await db.insert(schema.staffInvites).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + INVITE_TTL_MS),
  });
  return token;
}

/** The person a valid, unused, unexpired link belongs to. Null otherwise. */
export async function findValidInvite(token: string) {
  if (!token || token.length > 200) return null;
  const [row] = await db
    .select({
      inviteId: schema.staffInvites.id,
      userId: schema.staffInvites.userId,
      email: schema.staffUsers.email,
      name: schema.staffUsers.name,
      disabledAt: schema.staffUsers.disabledAt,
    })
    .from(schema.staffInvites)
    .innerJoin(schema.staffUsers, eq(schema.staffUsers.id, schema.staffInvites.userId))
    .where(
      and(
        eq(schema.staffInvites.tokenHash, hashToken(token)),
        isNull(schema.staffInvites.usedAt),
        gt(schema.staffInvites.expiresAt, new Date())
      )
    )
    .limit(1);
  if (!row || row.disabledAt) return null;
  return row;
}
