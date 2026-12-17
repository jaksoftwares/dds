"use server";

import { redirect } from "next/navigation";
import { and, eq, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { hashPassword } from "@/lib/auth/password";
import { createStaffSession } from "@/lib/auth/session";
import { findValidInvite } from "@/lib/auth/invite";
import { clientIpHash, consumeRateLimit } from "@/lib/rate-limit";

export type SetPasswordState = { error?: string };

const passwordSchema = z
  .object({
    token: z.string().min(1).max(200),
    password: z.string().min(12, "Use at least 12 characters.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "The two passwords do not match.", path: ["confirm"] });

export async function setPassword(_prev: SetPasswordState, formData: FormData): Promise<SetPasswordState> {
  const parsed = passwordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (!(await consumeRateLimit(`setpw:${await clientIpHash()}`, 10, 15 * 60))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }

  const invite = await findValidInvite(parsed.data.token);
  if (!invite) return { error: "This link has expired or has already been used. Ask for a new invitation." };

  const passwordHash = await hashPassword(parsed.data.password);

  // Claim the link first, in one statement that only succeeds while it is unused and unexpired.
  const claimed = await db
    .update(schema.staffInvites)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.staffInvites.id, invite.inviteId), isNull(schema.staffInvites.usedAt)))
    .returning({ id: schema.staffInvites.id });
  if (claimed.length === 0) return { error: "This link has already been used. Ask for a new invitation." };

  await db
    .update(schema.staffUsers)
    .set({ passwordHash, lastLoginAt: new Date() })
    .where(eq(schema.staffUsers.id, invite.userId));
  await db
    .delete(schema.staffInvites)
    .where(and(eq(schema.staffInvites.userId, invite.userId), ne(schema.staffInvites.id, invite.inviteId)));

  await createStaffSession(invite.userId);
  redirect("/admin");
}
